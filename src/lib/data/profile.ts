import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { MentorStats, PointTransaction, Profile, UserSkill } from "@/types/database";

/** Leituras de perfil e pontos para Server Components. Todas respeitam o RLS do usuário logado. */

export type PublicProfile = Profile & { skills: UserSkill[]; stats: MentorStats | null };

/**
 * Id do usuário logado ou null. Deduplicado por requisição; getClaims() valida o JWT localmente,
 * sem ida ao servidor de Auth.
 */
export const getSessionUser = cache(async (): Promise<{ id: string } | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  return id ? { id } : null;
});

/** Perfil do usuário logado, ou null se não estiver logado. */
export const getMyProfile = cache(async (): Promise<Profile | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) console.error("[db] getMyProfile", error);
  return data;
});

/**
 * Para o layout das telas logadas: manda para /entrar quem não está logado e para /boas-vindas
 * quem ainda não completou o cadastro. Retorna null só quando o Supabase não está configurado
 * (modo de quem mexe só no visual).
 */
export async function requireOnboardedUser(): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null;
  const profile = await getMyProfile();
  if (!profile) redirect("/entrar");
  if (!profile.onboarded) redirect("/boas-vindas");
  return profile;
}

/** Para a tela /boas-vindas: exige login, mas não o cadastro completo. Quem já completou vai para /inicio. */
export async function requireUserForOnboarding(): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null;
  const profile = await getMyProfile();
  if (!profile) redirect("/entrar");
  if (profile.onboarded) redirect("/inicio");
  return profile;
}

/** Perfil público com habilidades e números de mentor (nota, horas, aulas). */
export const getProfile = cache(async (id: string): Promise<PublicProfile | null> => {
  const supabase = await createClient();
  const me = await getSessionUser();
  // Perfil próprio: reaproveita a linha já buscada por getMyProfile nesta requisição.
  const profileQuery =
    me?.id === id
      ? getMyProfile().then((data) => ({ data, error: null }))
      : supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  const [profile, skills, stats] = await Promise.all([
    profileQuery,
    supabase.from("user_skills").select("*").eq("user_id", id).order("created_at"),
    supabase.from("mentor_stats").select("*").eq("mentor_id", id).maybeSingle(),
  ]);
  if (profile.error) console.error("[db] getProfile", profile.error);
  if (!profile.data) return null;
  return { ...profile.data, skills: skills.data ?? [], stats: stats.data ?? null };
});

/** Saldo de pontos do usuário logado (soma do extrato). */
export const getMyBalance = cache(async (): Promise<number> => {
  const user = await getSessionUser();
  if (!user) return 0;
  const supabase = await createClient();
  const { data, error } = await supabase.from("user_balances").select("balance").eq("user_id", user.id).maybeSingle();
  if (error) console.error("[db] getMyBalance", error);
  return data?.balance ?? 0;
});

/** Extrato de pontos do usuário logado, mais recentes primeiro. */
export async function getMyTransactions(limit = 50): Promise<PointTransaction[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("point_transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) console.error("[db] getMyTransactions", error);
  return data ?? [];
}
