import { ChatListScreen } from "@/components/screens/chat-screens";
import { toConversationVM } from "@/components/screens/adapters";
import { mockConversations } from "@/components/screens/mock-data";
import { listConversations } from "@/lib/data/chat";
import { getSessionUser } from "@/lib/data/profile";

export const metadata = { title: "Mensagens" };

export default async function Page() {
  const user = await getSessionUser();
  if (!user) return <ChatListScreen conversations={mockConversations} />;
  const conversations = await listConversations();
  return <ChatListScreen conversations={conversations.map((c) => toConversationVM(c, user.id))} />;
}
