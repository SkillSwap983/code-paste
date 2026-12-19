import { notFound } from "next/navigation";
import { getConversation } from "@/lib/data/chat";
import { getSessionUser } from "@/lib/data/profile";
import { ChatThread } from "./chat-thread";

export const metadata = { title: "Conversa" };

export default async function Page({ params }: PageProps<"/chat/[id]">) {
  const { id } = await params;
  const [conversation, user] = await Promise.all([getConversation(id), getSessionUser()]);
  if (!conversation || !user) notFound();

  return (
    <ChatThread
      conversationId={conversation.id}
      contact={{ name: conversation.other?.full_name || "Usuário", avatarUrl: conversation.other?.avatar_url }}
      initial={conversation.messages}
      myId={user.id}
    />
  );
}
