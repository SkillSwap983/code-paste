import { notFound, redirect } from "next/navigation";
import { getLesson } from "@/lib/data/lessons";
import { getSessionUser } from "@/lib/data/profile";
import { SlotsForm } from "./slots-form";

export const metadata = { title: "Horários da aula" };

export default async function Page({ params }: PageProps<"/aulas/[id]/horarios">) {
  const { id } = await params;
  const [lesson, user] = await Promise.all([getLesson(id), getSessionUser()]);
  if (!lesson) notFound();
  if (user?.id !== lesson.mentor_id) redirect(`/aulas/${id}`);
  return <SlotsForm lessonId={id} lessonTitle={lesson.title} slots={lesson.slots.map((s) => ({ id: s.id, startsAt: s.starts_at }))} />;
}
