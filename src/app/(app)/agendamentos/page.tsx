import { toMyBookingVM } from "@/components/screens/adapters";
import { mockBookings } from "@/components/screens/mock-bookings";
import { listMyBookings } from "@/lib/data/bookings";
import { findConversationWith } from "@/lib/data/chat";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { BookingsView } from "./bookings-view";

export const metadata = { title: "Meus agendamentos" };

export default async function Page() {
  if (!isSupabaseConfigured) return <BookingsView bookings={mockBookings} />;

  const items = await listMyBookings({ quando: "todas", limit: 100 });
  // Conversa só para aulas por chat ainda abertas (botão "Entrar na aula").
  const people = [...new Set(items.filter((b) => b.status === "agendada" && b.format === "chat" && b.other).map((b) => b.other!.id))];
  const convs = new Map(await Promise.all(people.map(async (id) => [id, await findConversationWith(id)] as const)));

  return <BookingsView bookings={items.map((b) => toMyBookingVM(b, b.other ? convs.get(b.other.id) : null))} />;
}
