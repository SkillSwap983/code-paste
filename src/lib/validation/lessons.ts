import { z } from "zod";

/** Esquemas de aulas e horários, compartilháveis com os formulários do frontend. */

export const lessonSchema = z
  .object({
    title: z.string().trim().min(4, "Mínimo de 4 caracteres.").max(100, "Use no máximo 100 caracteres."),
    description: z.string().trim().max(2000, "Use no máximo 2000 caracteres.").default(""),
    topics: z
      .array(z.string().trim().min(1).max(80, "Cada tópico com no máximo 80 caracteres."))
      .max(10, "No máximo 10 tópicos.")
      .default([]),
    categoryId: z.number().int().positive("Escolha uma categoria."),
    level: z.enum(["basica", "intermediaria", "avancada"]).default("basica"),
    durationMinutes: z.union([z.literal(30), z.literal(60), z.literal(90), z.literal(120)]).default(60),
    formats: z.array(z.enum(["videochamada", "chat"])).min(1, "Escolha pelo menos um formato.").default(["videochamada"]),
    meetingUrl: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v))
      .pipe(z.url({ protocol: /^https$/, message: "Use um link https (Meet, Jitsi...)." }).nullable())
      .nullable()
      .optional(),
  })
  .refine((v) => !v.formats.includes("videochamada") || v.meetingUrl, {
    message: "Informe o link da videochamada.",
    path: ["meetingUrl"],
  });
export type LessonInput = z.input<typeof lessonSchema>;

export const lessonUpdateSchema = z.object({
  title: z.string().trim().min(4).max(100).optional(),
  description: z.string().trim().max(2000).optional(),
  topics: z.array(z.string().trim().min(1).max(80)).max(10).optional(),
  categoryId: z.number().int().positive().optional(),
  level: z.enum(["basica", "intermediaria", "avancada"]).optional(),
  durationMinutes: z.union([z.literal(30), z.literal(60), z.literal(90), z.literal(120)]).optional(),
  formats: z.array(z.enum(["videochamada", "chat"])).min(1).optional(),
  meetingUrl: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.url({ protocol: /^https$/, message: "Use um link https (Meet, Jitsi...)." }).nullable())
    .nullable()
    .optional(),
  isActive: z.boolean().optional(),
});
export type LessonUpdateInput = z.input<typeof lessonUpdateSchema>;

export const slotsSchema = z.object({
  lessonId: z.uuid("Aula inválida."),
  startsAt: z
    .array(z.iso.datetime({ offset: true, message: "Data e hora inválidas." }))
    .min(1, "Escolha pelo menos um horário.")
    .max(20, "No máximo 20 horários por vez."),
});
export type SlotsInput = z.input<typeof slotsSchema>;

export const lessonFiltersSchema = z.object({
  categoria: z.string().trim().max(40).optional(),
  mentorId: z.uuid().optional(),
  busca: z.string().trim().max(80).optional(),
  limit: z.number().int().min(1).max(50).default(20),
  offset: z.number().int().min(0).default(0),
});
export type LessonFilters = z.input<typeof lessonFiltersSchema>;
