import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Conversation, ConversationListItem, Message } from "@/types/database";
import type { PersonSummary } from "./bookings";
import { getSessionUser } from "./profile";

/** Leituras do chat. O RLS só devolve conversas e mensagens de que a pessoa participa. */

/** Item da lista de conversas: outra pessoa, última mensagem e não lidas (visão conversation_list). */
export type ConversationItem = ConversationListItem;

export type ConversationDetail = Conversation & { other: PersonSummary | null; messages: Message[] };

const otherOf = (c: Conversation, me: string) => (c.user_a === me ? c.user_b : c.user_a);

/** Lista de conversas em uma consulta. */
export async function listConversations(limit = 50): Promise<ConversationItem[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversation_list")
    .select("*")
    .order("last_message_at", { ascending: false })
    .limit(limit);
  if (error) console.error("[db] listConversations", error);
  return data ?? [];
}

/** Total de mensagens não lidas (selo na barra inferior). Uma consulta pequena. */
export async function getUnreadCount(): Promise<number> {
  const user = await getSessionUser();
  if (!user) return 0;
  const supabase = await createClient();
  const { data, error } = await supabase.from("conversation_list").select("unread").gt("unread", 0);
  if (error) console.error("[db] getUnreadCount", error);
  return (data ?? []).reduce((sum, c) => sum + c.unread, 0);
}

/** Conversa com as últimas mensagens (em ordem cronológica). */
export const getConversation = cache(async (id: string, limit = 100): Promise<ConversationDetail | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data: conv, error } = await supabase.from("conversations").select("*").eq("id", id).maybeSingle();
  if (error) console.error("[db] getConversation", error);
  if (!conv) return null;

  const [other, messages] = await Promise.all([
    supabase.from("profiles").select("id, full_name, avatar_url").eq("id", otherOf(conv, user.id)).maybeSingle(),
    supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: false })
      .limit(limit),
  ]);
  return { ...conv, other: other.data ?? null, messages: (messages.data ?? []).reverse() };
});

/** Mensagens mais antigas que `beforeId`, para "carregar mais". */
export async function getMessages(conversationId: string, beforeId?: number, limit = 50): Promise<Message[]> {
  const supabase = await createClient();
  let query = supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("id", { ascending: false })
    .limit(limit);
  if (beforeId) query = query.lt("id", beforeId);
  const { data, error } = await query;
  if (error) console.error("[db] getMessages", error);
  return (data ?? []).reverse();
}

/** Id da conversa com outra pessoa, se existir (ex.: botão "conversar" no agendamento). */
export async function findConversationWith(otherUserId: string): Promise<string | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const [a, b] = [user.id, otherUserId].sort();
  const supabase = await createClient();
  const { data } = await supabase.from("conversations").select("id").eq("user_a", a).eq("user_b", b).maybeSingle();
  return data?.id ?? null;
}
