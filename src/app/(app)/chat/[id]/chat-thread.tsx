"use client";

import { ChatThreadScreen } from "@/components/screens/chat-screens";
import { toMessageVM } from "@/components/screens/adapters";
import type { ConversationVM } from "@/components/screens/types";
import { useConversation } from "@/lib/chat/use-conversation";
import type { Message } from "@/types/database";

export function ChatThread({
  conversationId,
  contact,
  initial,
  myId,
}: {
  conversationId: string;
  contact: ConversationVM["with"];
  initial: Message[];
  myId: string;
}) {
  const { messages, send, error } = useConversation(conversationId, initial, myId);
  return (
    <>
      <ChatThreadScreen contact={contact} messages={messages.map((m) => toMessageVM(m, myId))} onSend={(text) => void send(text)} />
      {error && (
        <p role="alert" className="fixed inset-x-0 bottom-20 mx-auto w-fit rounded-full bg-danger px-4 py-2 text-sm font-semibold text-white">
          {error}
        </p>
      )}
    </>
  );
}
