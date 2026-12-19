import { notFound, redirect } from "next/navigation";
import { toClassVM } from "@/components/screens/adapters";
import { getLesson } from "@/lib/data/lessons";
import { getSessionUser } from "@/lib/data/profile";
import { BookingForm } from "./booking-form";

export const metadata = { title: "Agendar aula" };

export default async function Page({ params }: PageProps<"/aulas/[id]/agendar">) {
  const { id } = await params;
  const [lesson, user] = await Promise.all([getLesson(id), getSessionUser()]);
  if (!lesson) notFound();
  if (user?.id === lesson.mentor_id) redirect(`/aulas/${id}`);

  return <BookingForm cls={toClassVM(lesson)} slots={lesson.slots.map((s) => ({ id: s.id, startsAt: s.starts_at }))} />;
}
