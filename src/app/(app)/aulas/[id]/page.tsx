import { notFound } from "next/navigation";
import { ClassDetailScreen } from "@/components/screens/class-detail-screen";
import { toClassVM, toReviewVM } from "@/components/screens/adapters";
import { getLesson } from "@/lib/data/lessons";
import { getMyBalance, getSessionUser } from "@/lib/data/profile";

export async function generateMetadata({ params }: PageProps<"/aulas/[id]">) {
  const { id } = await params;
  const lesson = await getLesson(id);
  return { title: lesson?.title ?? "Aula" };
}

export default async function Page({ params }: PageProps<"/aulas/[id]">) {
  const { id } = await params;
  const [lesson, balance, user] = await Promise.all([getLesson(id), getMyBalance(), getSessionUser()]);
  if (!lesson) notFound();

  return (
    <ClassDetailScreen
      cls={toClassVM(lesson, lesson.mentorStats?.learners_count ?? 0)}
      balance={balance}
      reviews={lesson.reviews.map(toReviewVM)}
      bookHref={`/aulas/${id}/agendar`}
      isOwner={user?.id === lesson.mentor_id}
    />
  );
}
