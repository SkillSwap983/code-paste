import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../src/types/database";
import { env, uniqueEmail } from "./env";

const options = { auth: { persistSession: false, autoRefreshToken: false } };

/** Cliente administrador do Supabase LOCAL: só cria usuários de teste. */
export function adminClient() {
  return createClient<Database>(env.supabaseUrl(), env.secretKey(), options);
}

export type TestUser = { id: string; email: string; client: SupabaseClient<Database> };

/**
 * Cria um usuário confirmado e devolve um cliente logado como ele, sujeito ao RLS
 * exatamente como o app. A senha existe só no Supabase local de teste; o app usa link mágico.
 */
export async function createTestUser(name: string): Promise<TestUser> {
  const email = uniqueEmail(name);
  const password = `Teste-${crypto.randomUUID()}`;
  const { data, error } = await adminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name },
  });
  if (error || !data.user) throw error ?? new Error("Falha ao criar usuário de teste");

  const client = createClient<Database>(env.supabaseUrl(), env.publishableKey(), options);
  const { error: loginError } = await client.auth.signInWithPassword({ email, password });
  if (loginError) throw loginError;
  return { id: data.user.id, email, client };
}

export async function balanceOf(user: TestUser): Promise<number> {
  const { data, error } = await user.client.from("user_balances").select("balance").eq("user_id", user.id).single();
  if (error) throw error;
  return data.balance ?? 0;
}
