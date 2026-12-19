import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { lessonFiltersSchema, type LessonFilters } from "@/lib/validation/lessons";
import { z } from "zod";
import type { Category, Lesson, LessonCatalogItem, LessonSlot, MentorStats, Review } from "@/types/database";
import { getSessionUser } from "./profile";

/** Leituras do catálogo de aulas para Server Components. */

/** Item do catálogo: aula + mentor + nota + categoria + próximo horário (visão lesson_catalog). */
export type LessonCard = LessonCatalogItem;

export type LessonDetail = LessonCatalogItem & {
  slots: LessonSlot[];
  mentorStats: MentorStats | null;
  reviews: (Pick<Review, "id" | "rating" | "comment" | "created_at"> & { reviewer_name: string })[];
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

/** Catálogo: aulas ativas, filtradas por categoria (slug), mentor e busca. Uma consulta. */
export async function listLessons(filters: LessonFilters = {}): Promise<LessonCard[]> {
  const f = lessonFiltersSchema.parse(filters);
  const supabase = await createClient();

  let query = supabase
    .from("lesson_catalog")
    .select("*")
    .order("created_at", { ascending: false })
    .range(f.offset, f.offset + f.limit - 1);
  if (f.categoria) query = query.eq("category_slug", f.categoria);
  if (f.mentorId) query = query.eq("mentor_id", f.mentorId);
  const term = f.busca ? sanitizeSearch(f.busca) : "";
  if (term) query = query.or(`title.ilike.*${term}*,description.ilike.*${term}*`);

  const { data, error } = await query;
  if (error) console.error("[db] listLessons", error);
  return data ?? [];
}

/**
 * Detalhe da aula ativa: dados do catálogo, horários livres, números do mentor e últimas avaliações.
 * Quatro consultas em paralelo (uma rodada). Aula desativada retorna null (o mentor vê em listMyLessons).
 */
export const getLesson = cache(async (id: string): Promise<LessonDetail | null> => {
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data: lesson, error } = await supabase.from("lesson_catalog").select("*").eq("id", id).maybeSingle();
  if (error) console.error("[db] getLesson", error);
  if (!lesson) return null;

  const [slots, stats, reviews] = await Promise.all([
    supabase
      .from("lesson_slots")
      .select("*")
      .eq("lesson_id", id)
      .eq("is_booked", false)
      .gt("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(60),
    supabase.from("mentor_stats").select("*").eq("mentor_id", lesson.mentor_id).maybeSingle(),
    supabase
      .from("reviews")
      .select("id, rating, comment, created_at, reviewer:profiles!reviewer_id(full_name)")
      .eq("mentor_id", lesson.mentor_id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  return {
    ...lesson,
    slots: slots.data ?? [],
    mentorStats: stats.data ?? null,
    reviews: (reviews.data ?? []).map(({ reviewer, ...r }) => ({ ...r, reviewer_name: reviewer?.full_name ?? "" })),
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
