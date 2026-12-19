import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Conversation, Message } from "@/types/database";
import type { PersonSummary } from "./bookings";
import { getSessionUser } from "./profile";

/** Leituras do chat. O RLS só devolve conversas e mensagens de que a pessoa participa. */

export type ConversationItem = Conversation & {
  other: PersonSummary | null;
  last_message: Pick<Message, "body" | "sender_id" | "created_at"> | null;
  unread: number;
};

export type ConversationDetail = Conversation & { other: PersonSummary | null; messages: Message[] };

const otherOf = (c: Conversation, me: string) => (c.user_a === me ? c.user_b : c.user_a);

export async function listConversations(limit = 50): Promise<ConversationItem[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data: convs, error } = await supabase
    .from("conversations")
    .select("*")
    .order("last_message_at", { ascending: false })
    .limit(limit);
  if (error) console.error("[db] listConversations", error);
  if (!convs?.length) return [];

  // Três consultas no total, não uma por conversa: as mensagens recentes de todas as conversas
  // dão a última mensagem e a contagem de não lidas.
  const [people, recent] = await Promise.all([
    supabase.from("profiles").select("id, full_name, avatar_url").in("id", convs.map((c) => otherOf(c, user.id))),
    supabase
      .from("messages")
      .select("conversation_id, body, sender_id, created_at, read_at")
      .in("conversation_id", convs.map((c) => c.id))
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);

  const peopleMap = new Map((people.data ?? []).map((p) => [p.id, p]));
  const lastMap = new Map<string, ConversationItem["last_message"]>();
  const unreadMap = new Map<string, number>();
  for (const m of recent.data ?? []) {
    if (!lastMap.has(m.conversation_id)) {
      lastMap.set(m.conversation_id, { body: m.body, sender_id: m.sender_id, created_at: m.created_at });
    }
    if (!m.read_at && m.sender_id !== user.id) unreadMap.set(m.conversation_id, (unreadMap.get(m.conversation_id) ?? 0) + 1);
  }

  return convs.map((c) => ({
    ...c,
    other: peopleMap.get(otherOf(c, user.id)) ?? null,
    last_message: lastMap.get(c.id) ?? null,
    unread: unreadMap.get(c.id) ?? 0,
  }));
}

/** Total de mensagens não lidas (para o selo na barra inferior). */
export async function getUnreadCount(): Promise<number> {
  const user = await getSessionUser();
  if (!user) return 0;
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .is("read_at", null)
    .neq("sender_id", user.id);
  if (error) console.error("[db] getUnreadCount", error);
  return count ?? 0;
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
