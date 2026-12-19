import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { lessonFiltersSchema, type LessonFilters } from "@/lib/validation/lessons";
import type { AccountLevel, Category, Lesson, LessonSlot, MentorStats, Review } from "@/types/database";
import { getSessionUser } from "./profile";

/** Leituras do catálogo de aulas para Server Components. */

export type MentorSummary = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  account_level: AccountLevel;
  avg_rating: number;
  review_count: number;
};

export type LessonCard = Lesson & { mentor: MentorSummary | null; category: Category | null };

export type LessonDetail = LessonCard & {
  slots: LessonSlot[];
  mentorStats: MentorStats | null;
  reviews: (Review & { reviewer_name: string })[];
};

export type MyLesson = Lesson & { openSlots: number; nextSlot: string | null };

export const listCategories = cache(async (): Promise<Category[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*").order("id");
  if (error) console.error("[db] listCategories", error);
  return data ?? [];
});

/** Remove caracteres que quebram o filtro `or` do PostgREST. */
function sanitizeSearch(term: string) {
  return term.replace(/[,()%*\\:."']/g, " ").replace(/\s+/g, " ").trim();
}

/** Mentores + estatísticas em duas consultas paralelas (não uma por mentor). */
async function mentorsById(ids: string[]) {
  const unique = [...new Set(ids)];
  if (!unique.length) return { mentors: new Map<string, MentorSummary>(), stats: new Map<string, MentorStats>() };
  const supabase = await createClient();
  const [profiles, stats] = await Promise.all([
    supabase.from("profiles").select("id, full_name, avatar_url, account_level").in("id", unique),
    supabase.from("mentor_stats").select("*").in("mentor_id", unique),
  ]);
  if (profiles.error) console.error("[db] mentorsById", profiles.error);
  const statsMap = new Map((stats.data ?? []).map((s) => [s.mentor_id, s]));
  const mentors = new Map(
    (profiles.data ?? []).map((p) => {
      const s = statsMap.get(p.id);
      return [p.id, { ...p, avg_rating: Number(s?.avg_rating ?? 0), review_count: s?.review_count ?? 0 }];
    }),
  );
  return { mentors, stats: statsMap };
}

/** Catálogo: aulas ativas, filtradas por categoria (slug), mentor e busca no título/descrição. */
export async function listLessons(filters: LessonFilters = {}): Promise<LessonCard[]> {
  const f = lessonFiltersSchema.parse(filters);
  const supabase = await createClient();
  const categories = await listCategories();

  let query = supabase
    .from("lessons")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .range(f.offset, f.offset + f.limit - 1);

  if (f.categoria) {
    const cat = categories.find((c) => c.slug === f.categoria);
    if (!cat) return [];
    query = query.eq("category_id", cat.id);
  }
  if (f.mentorId) query = query.eq("mentor_id", f.mentorId);
  const term = f.busca ? sanitizeSearch(f.busca) : "";
  if (term) query = query.or(`title.ilike.*${term}*,description.ilike.*${term}*`);

  const { data, error } = await query;
  if (error) console.error("[db] listLessons", error);
  const lessons = data ?? [];
  const { mentors } = await mentorsById(lessons.map((l) => l.mentor_id));
  const catMap = new Map(categories.map((c) => [c.id, c]));
  return lessons.map((l) => ({ ...l, mentor: mentors.get(l.mentor_id) ?? null, category: catMap.get(l.category_id) ?? null }));
}

/** Detalhe da aula: mentor, horários livres no futuro e últimas avaliações do mentor. */
export const getLesson = cache(async (id: string): Promise<LessonDetail | null> => {
  const supabase = await createClient();
  const { data: lesson, error } = await supabase.from("lessons").select("*").eq("id", id).maybeSingle();
  if (error) console.error("[db] getLesson", error);
  if (!lesson) return null;

  const [{ mentors, stats }, categories, slots, reviews] = await Promise.all([
    mentorsById([lesson.mentor_id]),
    listCategories(),
    supabase
      .from("lesson_slots")
      .select("*")
      .eq("lesson_id", id)
      .eq("is_booked", false)
      .gt("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(60),
    supabase
      .from("reviews")
      .select("*")
      .eq("mentor_id", lesson.mentor_id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const reviewerIds = [...new Set((reviews.data ?? []).map((r) => r.reviewer_id))];
  const names = reviewerIds.length
    ? ((await supabase.from("profiles").select("id, full_name").in("id", reviewerIds)).data ?? [])
    : [];
  const nameMap = new Map(names.map((n) => [n.id, n.full_name]));

  return {
    ...lesson,
    mentor: mentors.get(lesson.mentor_id) ?? null,
    category: categories.find((c) => c.id === lesson.category_id) ?? null,
    slots: slots.data ?? [],
    mentorStats: stats.get(lesson.mentor_id) ?? null,
    reviews: (reviews.data ?? []).map((r) => ({ ...r, reviewer_name: nameMap.get(r.reviewer_id) ?? "" })),
  };
});

/** Aulas do mentor logado (inclusive desativadas), com contagem de horários livres. */
export async function listMyLessons(): Promise<MyLesson[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data: lessons, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("mentor_id", user.id)
    .order("created_at", { ascending: false });
  if (error) console.error("[db] listMyLessons", error);
  if (!lessons?.length) return [];

  const { data: slots } = await supabase
    .from("lesson_slots")
    .select("lesson_id, starts_at")
    .in("lesson_id", lessons.map((l) => l.id))
    .eq("is_booked", false)
    .gt("starts_at", new Date().toISOString())
    .order("starts_at");

  return lessons.map((l) => {
    const mine = (slots ?? []).filter((s) => s.lesson_id === l.id);
    return { ...l, openSlots: mine.length, nextSlot: mine[0]?.starts_at ?? null };
  });
}
