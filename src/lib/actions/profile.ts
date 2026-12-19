"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { fail, fromDbError, fromZodError, NOT_LOGGED_IN, ok, type ActionResult } from "@/lib/result";
import {
  onboardingSchema,
  profileSchema,
  skillSchema,
  type OnboardingInput,
  type ProfileInput,
  type SkillInput,
} from "@/lib/validation/profile";

async function authed() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

/** Primeiro acesso: dados do perfil + habilidades. Marca o cadastro como completo por último. */
export async function completeOnboarding(input: OnboardingInput): Promise<ActionResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { teaches, learns, fullName, ...rest } = parsed.data;
  const skills = [
    ...teaches.map((s) => ({ kind: "ensina" as const, ...s })),
    ...learns.map((s) => ({ kind: "aprende" as const, ...s })),
  ].map((s) => ({ user_id: user.id, kind: s.kind, name: s.name, category_id: s.categoryId ?? null }));

  if (skills.length) {
    const { error } = await supabase
      .from("user_skills")
      .upsert(skills, { onConflict: "user_id,kind,name", ignoreDuplicates: true });
    if (error) return fromDbError(error, "completeOnboarding.skills");
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, ...rest, onboarded: true })
    .eq("id", user.id);
  if (error) return fromDbError(error, "completeOnboarding.profile");

  revalidatePath("/", "layout");
  return ok();
}

export async function updateProfile(input: ProfileInput): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { fullName, ...rest } = parsed.data;
  const { error } = await supabase.from("profiles").update({ full_name: fullName, ...rest }).eq("id", user.id);
  if (error) return fromDbError(error, "updateProfile");

  revalidatePath("/perfil", "layout");
  return ok();
}

export async function addSkill(input: SkillInput): Promise<ActionResult<{ id: string }>> {
  const parsed = skillSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { data, error } = await supabase
    .from("user_skills")
    .insert({ user_id: user.id, kind: parsed.data.kind, name: parsed.data.name, category_id: parsed.data.categoryId ?? null })
    .select("id")
    .single();
  if (error) return fromDbError(error, "addSkill");

  revalidatePath("/perfil", "layout");
  return ok({ id: data.id });
}

export async function removeSkill(skillId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(skillId).success) return fail("Habilidade inválida.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  // RLS já impede apagar a de outra pessoa; o filtro por user_id deixa isso explícito.
  const { error } = await supabase.from("user_skills").delete().eq("id", skillId).eq("user_id", user.id);
  if (error) return fromDbError(error, "removeSkill");

  revalidatePath("/perfil", "layout");
  return ok();
}
