import { MyLessonsScreen } from "@/components/screens/my-lessons-screen";
import { listMyLessons } from "@/lib/data/lessons";

export const metadata = { title: "Minhas aulas" };

export default async function Page() {
  const lessons = await listMyLessons();
  return (
    <MyLessonsScreen
      lessons={lessons.map((l) => ({
        id: l.id,
        title: l.title,
        level: l.level,
        points: l.price_points,
        isActive: l.is_active,
        openSlots: l.openSlots,
        nextSlot: l.nextSlot,
      }))}
    />
  );
}
