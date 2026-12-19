import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Cliente do Supabase da requisição + usuário validado (ou null). Use no início de cada Server Action. */
export async function authed() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}
