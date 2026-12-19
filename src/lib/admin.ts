import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Cliente com a chave secreta do Supabase (decisão B7). Ignora o RLS: use só no servidor,
 * para tarefas do sistema (cron, buscar e-mail de participantes). Nunca exponha o resultado cru ao usuário.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createClient<Database>(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

/** E-mail de login de um usuário (fica em auth.users, fora do alcance do RLS). */
export async function getUserEmail(admin: AdminClient, userId: string): Promise<string | null> {
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error) console.error("[admin] getUserEmail", error);
  return data.user?.email ?? null;
}
