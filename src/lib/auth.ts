import "server-only";
import { createClient } from "@/lib/supabase/server";

/**
 * Cliente do Supabase da requisição + id do usuário logado (ou null). Use no início de cada Server Action.
 * getClaims() valida o JWT localmente (chaves assimétricas do Supabase), sem ida ao servidor de Auth.
 */
export async function authed() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  return { supabase, user: id ? { id } : null };
}
