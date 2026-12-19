import { redirect } from "next/navigation";
import { categoryEmoji } from "@/components/screens/adapters";
import { listCategories } from "@/lib/data/lessons";
import { getMyProfile } from "@/lib/data/profile";
import { ALLOWED_LESSON_LEVELS } from "@/lib/points";
import { NewLessonForm } from "./new-lesson-form";

export const metadata = { title: "Nova aula" };

export default async function Page() {
  const [me, categories] = await Promise.all([getMyProfile(), listCategories()]);
  if (!me) redirect("/perfil");
  return (
    <NewLessonForm
      categories={categories.map((c) => ({ id: c.id, name: c.name, emoji: categoryEmoji(c.slug) }))}
      allowedLevels={ALLOWED_LESSON_LEVELS[me.account_level]}
    />
  );
}
