import { toMyBookingVM } from "@/components/screens/adapters";
import { mockBookings } from "@/components/screens/mock-bookings";
import { listMyBookings } from "@/lib/data/bookings";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { BookingsView } from "./bookings-view";

export const metadata = { title: "Meus agendamentos" };

export default async function Page() {
  if (!isSupabaseConfigured) return <BookingsView bookings={mockBookings} />;
  const items = await listMyBookings({ quando: "todas", limit: 100 });
  return <BookingsView bookings={items.map((b) => toMyBookingVM(b, b.conversation_id))} />;
}
