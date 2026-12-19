import { SearchScreen } from "@/components/screens/search-screen";
import { instructorsFromLessons, toCategoryVM, toClassVM } from "@/components/screens/adapters";
import * as mock from "@/components/screens/mock-data";
import { listCategories, listLessons } from "@/lib/data/lessons";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata = { title: "Buscar" };

export default async function Page({ searchParams }: PageProps<"/buscar">) {
  const params = await searchParams;
  const initialQuery = typeof params.busca === "string" ? params.busca : "";
  const initialCategory = typeof params.categoria === "string" ? params.categoria : "todas";

  if (!isSupabaseConfigured) {
    return <SearchScreen classes={mock.mockClasses} instructors={mock.mockInstructors} categories={mock.mockCategories} initialQuery={initialQuery} initialCategory={initialCategory} />;
  }

  // MVP: carrega o catálogo (até 50 aulas) e a tela filtra na hora, sem ida ao servidor a cada letra.
  const [categories, lessons] = await Promise.all([listCategories(), listLessons({ limit: 50 })]);
  return (
    <SearchScreen
      classes={lessons.map((l) => toClassVM(l))}
      instructors={instructorsFromLessons(lessons)}
      categories={categories.map(toCategoryVM)}
      initialQuery={initialQuery}
      initialCategory={initialCategory}
    />
  );
}
