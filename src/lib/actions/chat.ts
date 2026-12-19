"use server";

import { z } from "zod";
import { authed } from "@/lib/auth";
import { fail, fromDbError, fromZodError, NOT_LOGGED_IN, ok, type ActionResult } from "@/lib/result";
import { sendMessageSchema, type SendMessageInput } from "@/lib/validation/chat";
import type { Message } from "@/types/database";

/**
 * Envia uma mensagem. Passa pelo servidor (decisão B5) para validar;
 * no futuro é aqui que entra a moderação. O RLS confere participação e bloqueio.
 * Uma única ida ao banco (o insert já devolve a mensagem).
 */
export async function sendMessage(input: SendMessageInput): Promise<ActionResult<Message>> {
  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { data, error } = await supabase
    .from("messages")
    .insert({ conversation_id: parsed.data.conversationId, sender_id: user.id, body: parsed.data.body })
    .select("*")
    .single();
  if (error) {
    // RLS recusa quando não participa da conversa ou há bloqueio
    if (error.code === "42501") return fail("Não é possível enviar mensagem nesta conversa.");
    return fromDbError(error, "sendMessage");
  }
  return ok(data);
}

/** Marca como lidas as mensagens recebidas na conversa. */
export async function markConversationRead(conversationId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(conversationId).success) return fail("Conversa inválida.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { error } = await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_id", user.id)
    .is("read_at", null);
  if (error) return fromDbError(error, "markConversationRead");
  return ok();
}
