"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Search, SendHorizontal } from "lucide-react";
import { Avatar, EmptyState, Input, TopBar } from "@/components/ui";
import { ChatRow, MessageBubble } from "@/components/cards";
import { AppShell } from "./app-shell";
import type { ConversationVM, MessageVM } from "./types";

export function ChatListScreen({
  conversations,
}: {
  conversations: ConversationVM[];
}) {
  const [q, setQ] = useState("");
  const list = conversations.filter((c) =>
    c.with.name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <AppShell>
      <div className="space-y-4 px-5 pt-10 md:mx-auto md:max-w-3xl md:px-0">
        <h1 className="text-2xl font-extrabold md:text-3xl">Mensagens</h1>
        <Input
          type="search"
          aria-label="Buscar conversa"
          placeholder="Buscar conversa..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          icon={<Search className="size-4" />}
          className="bg-card shadow-card"
        />
        {list.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="size-7" />}
            title={
              conversations.length === 0
                ? "Nenhuma conversa ainda"
                : "Nenhuma conversa encontrada"
            }
            text="Quando você agendar uma aula, o chat com o instrutor aparece aqui."
          />
        ) : (
          <ul className="space-y-3 pb-4">
            {list.map((c) => (
              <li key={c.id}>
                <ChatRow convo={c} href={`/chat/${c.id}`} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}

export interface ChatThreadScreenProps {
  contact: ConversationVM["with"];
  messages: MessageVM[];
  onSend?: (text: string) => void;
  dayLabel?: string;
}

export function ChatThreadScreen({
  contact,
  messages,
  onSend,
  dayLabel = "Hoje",
}: ChatThreadScreenProps) {
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onSend?.(t);
    setText("");
  }

  return (
    <AppShell>
      <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col md:border-x md:border-line md:bg-card/40">
        <TopBar
          backHref="/chat"
          title={contact.name}
          subtitle={contact.online ? "Online agora" : undefined}
          right={
            <Avatar
              name={contact.name}
              src={contact.avatarUrl}
              size="sm"
              online={contact.online}
            />
          }
        />
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <p className="mb-4 text-center text-xs text-muted">{dayLabel}</p>
          <ol
            aria-label={`Conversa com ${contact.name}`}
            aria-live="polite"
            className="space-y-3"
          >
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
          </ol>
          <div ref={endRef} />
        </div>
        <form
          onSubmit={submit}
          className="pb-safe flex items-center gap-2 border-t border-line bg-card px-4 pt-3"
        >
          <label htmlFor="chat-input" className="sr-only">
            Escreva uma mensagem
          </label>
          <input
            id="chat-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escreva uma mensagem..."
            autoComplete="off"
            className="h-12 flex-1 rounded-full bg-brand-100/70 px-5 text-[15px] outline-none focus:ring-4 focus:ring-brand-500/15"
          />
          <button
            type="submit"
            aria-label="Enviar"
            disabled={!text.trim()}
            className="flex size-12 items-center justify-center rounded-full bg-brand-500 text-white transition disabled:bg-brand-100 disabled:text-brand-400"
          >
            <SendHorizontal aria-hidden className="size-5" />
          </button>
        </form>
      </div>
    </AppShell>
  );
}
