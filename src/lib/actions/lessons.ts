"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authed } from "@/lib/auth";
import { ACCOUNT_LEVEL_LABEL, ALLOWED_LESSON_LEVELS, LESSON_LEVEL_LABEL } from "@/lib/points";
import { fail, fromDbError, fromZodError, NOT_LOGGED_IN, ok, type ActionResult } from "@/lib/result";
import {
  lessonSchema,
  lessonUpdateSchema,
  slotsSchema,
  type LessonInput,
  type LessonUpdateInput,
  type SlotsInput,
} from "@/lib/validation/lessons";
import type { Database, LessonLevel } from "@/types/database";

type LessonUpdate = Database["public"]["Tables"]["lessons"]["Update"];

/** Checa antes do banco para dar uma mensagem amigável (o gatilho check_lesson_level continua valendo). */
async function levelError(supabase: Awaited<ReturnType<typeof authed>>["supabase"], userId: string, level: LessonLevel) {
  const { data } = await supabase.from("profiles").select("account_level").eq("id", userId).single();
  if (!data) return null;
  if (ALLOWED_LESSON_LEVELS[data.account_level].includes(level)) return null;
  return fail(
    `Com o nível ${ACCOUNT_LEVEL_LABEL[data.account_level]} você ainda não pode oferecer aulas de nível ${LESSON_LEVEL_LABEL[level]}.`,
    { level: "Nível acima do permitido para sua conta." },
  );
}

export async function createLesson(input: LessonInput): Promise<ActionResult<{ id: string }>> {
  const parsed = lessonSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const v = parsed.data;
  const blocked = await levelError(supabase, user.id, v.level);
  if (blocked) return blocked;

  const { data, error } = await supabase
    .from("lessons")
    .insert({
      mentor_id: user.id,
      title: v.title,
      description: v.description,
      topics: v.topics,
      category_id: v.categoryId,
      level: v.level,
      duration_minutes: v.durationMinutes,
      formats: v.formats,
      meeting_url: v.meetingUrl ?? null,
    })
    .select("id")
    .single();
  if (error) return fromDbError(error, "createLesson");

  revalidatePath("/", "layout");
  return ok({ id: data.id });
}

export async function updateLesson(lessonId: string, input: LessonUpdateInput): Promise<ActionResult> {
  if (!z.uuid().safeParse(lessonId).success) return fail("Aula inválida.");
  const parsed = lessonUpdateSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const v = parsed.data;
  if (v.level) {
    const blocked = await levelError(supabase, user.id, v.level);
    if (blocked) return blocked;
  }

  const patch: LessonUpdate = {};
  if (v.title !== undefined) patch.title = v.title;
  if (v.description !== undefined) patch.description = v.description;
  if (v.topics !== undefined) patch.topics = v.topics;
  if (v.categoryId !== undefined) patch.category_id = v.categoryId;
  if (v.level !== undefined) patch.level = v.level;
  if (v.durationMinutes !== undefined) patch.duration_minutes = v.durationMinutes;
  if (v.formats !== undefined) patch.formats = v.formats;
  if (v.meetingUrl !== undefined) patch.meeting_url = v.meetingUrl;
  if (v.isActive !== undefined) patch.is_active = v.isActive;
  if (!Object.keys(patch).length) return ok();

  const { data, error } = await supabase
    .from("lessons")
    .update(patch)
    .eq("id", lessonId)
    .eq("mentor_id", user.id)
    .select("id");
  if (error) return fromDbError(error, "updateLesson");
  if (!data.length) return fail("Aula não encontrada.");

  revalidatePath("/", "layout");
  return ok();
}

/** Adiciona horários livres a uma aula do mentor. O banco recusa horário no passado ou sobreposto. */
export async function addSlots(input: SlotsInput): Promise<ActionResult<{ count: number }>> {
  const parsed = slotsSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { lessonId, startsAt } = parsed.data;
  const unique = [...new Set(startsAt.map((s) => new Date(s).toISOString()))];
  if (unique.some((s) => new Date(s) <= new Date())) return fail("Escolha horários no futuro.");

  const { error } = await supabase.from("lesson_slots").insert(unique.map((s) => ({ lesson_id: lessonId, starts_at: s })));
  if (error) {
    if (error.code === "42501") return fail("Você só pode criar horários nas suas aulas.");
    return fromDbError(error, "addSlots");
  }

  revalidatePath(`/aulas/${lessonId}`);
  return ok({ count: unique.length });
}

/** Remove um horário livre (horário reservado não pode ser removido; cancele o agendamento). */
export async function removeSlot(slotId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(slotId).success) return fail("Horário inválido.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { data, error } = await supabase.from("lesson_slots").delete().eq("id", slotId).select("lesson_id");
  if (error) return fromDbError(error, "removeSlot");
  if (!data.length) return fail("Horário não encontrado ou já reservado.");

  revalidatePath(`/aulas/${data[0].lesson_id}`);
  return ok();
}
