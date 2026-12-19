import { HomeScreen } from "@/components/screens/home-screen";
import { instructorsFromLessons, toCategoryVM, toClassVM, toCurrentUserVM, toNextBookingVM, pickNextBooking } from "@/components/screens/adapters";
import * as mock from "@/components/screens/mock-data";
import { listMyBookings } from "@/lib/data/bookings";
import { listCategories, listLessons } from "@/lib/data/lessons";
import { getMyBalance, getMyProfile, getProfile } from "@/lib/data/profile";

export const metadata = { title: "Início" };

export default async function Page() {
  const me = await getMyProfile();
  if (!me) {
    // Sem Supabase configurado (só visual): dados de exemplo.
    return <HomeScreen user={mock.mockUser} categories={mock.mockCategories} recommended={mock.mockClasses} instructors={mock.mockInstructors} />;
  }

  const [full, balance, categories, lessons, upcoming] = await Promise.all([
    getProfile(me.id),
    getMyBalance(),
    listCategories(),
    listLessons({ limit: 30 }),
    listMyBookings({ quando: "proximas", limit: 5 }),
  ]);

  // Recomendadas: aulas de outras pessoas, primeiro as das categorias que a pessoa quer aprender.
  const wanted = new Set((full?.skills ?? []).filter((s) => s.kind === "aprende" && s.category_id).map((s) => s.category_id));
  const others = lessons.filter((l) => l.mentor_id !== me.id);
  const recommended = [...others.filter((l) => wanted.has(l.category_id)), ...others.filter((l) => !wanted.has(l.category_id))].slice(0, 8);
  const next = pickNextBooking(upcoming);

  return (
    <HomeScreen
      user={toCurrentUserVM(me, balance, full?.stats ?? null)}
      categories={categories.map(toCategoryVM)}
      recommended={recommended.map((l) => toClassVM(l))}
      instructors={instructorsFromLessons(others).slice(0, 5)}
      nextBooking={next ? toNextBookingVM(next) : null}
    />
  );
}
