"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { markConversationRead, sendMessage } from "@/lib/actions/chat";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Message } from "@/types/database";

function upsert(list: Message[], msg: Message) {
  const i = list.findIndex((m) => m.id === msg.id);
  if (i === -1) return [...list, msg].sort((a, b) => a.id - b.id);
  const next = list.slice();
  next[i] = msg;
  return next;
}

/**
 * Chat em tempo real de uma conversa (decisão B5).
 * Recebe as mensagens iniciais do servidor (getConversation) e assina as novas pelo Supabase Realtime.
 *
 *   const { messages, send, sending, error } = useConversation(conversa.id, conversa.messages, meuId);
 */
export function useConversation(conversationId: string, initial: Message[], myId: string | null) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const readTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialRef = useRef(initial);
  useEffect(() => {
    initialRef.current = initial;
  }, [initial]);

  const markRead = useCallback(() => {
    if (readTimer.current) clearTimeout(readTimer.current);
    readTimer.current = setTimeout(() => void markConversationRead(conversationId), 500);
  }, [conversationId]);

  // Novas mensagens iniciais (ex.: após router.refresh) substituem a lista.
  const [prevInitial, setPrevInitial] = useState(initial);
  if (prevInitial !== initial) {
    setPrevInitial(initial);
    setMessages(initial);
  }

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    // só chama o servidor se houver mensagem recebida não lida
    if (initialRef.current.some((m) => m.sender_id !== myId && !m.read_at)) markRead();
    const supabase = createClient();
    const channel = supabase
      .channel(`conversa:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          const msg = payload.new as Message;
          setMessages((list) => upsert(list, msg));
          if (msg.sender_id !== myId) markRead();
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => setMessages((list) => upsert(list, payload.new as Message)),
      )
      .subscribe();
    return () => {
      if (readTimer.current) clearTimeout(readTimer.current);
      void supabase.removeChannel(channel);
    };
  }, [conversationId, myId, markRead]);

  const send = useCallback(
    async (body: string) => {
      setSending(true);
      setError(null);
      const result = await sendMessage({ conversationId, body });
      setSending(false);
      if (!result.ok) {
        setError(result.error);
        return false;
      }
      setMessages((list) => upsert(list, result.data));
      return true;
    },
    [conversationId],
  );

  return { messages, send, sending, error };
}
