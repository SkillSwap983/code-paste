import { z } from "zod";

export const bookSlotSchema = z.object({
  slotId: z.uuid("Horário inválido."),
  format: z.enum(["videochamada", "chat"]).default("videochamada"),
  questions: z.string().trim().max(1000, "Use no máximo 1000 caracteres.").default(""),
});
export type BookSlotInput = z.input<typeof bookSlotSchema>;

export const reviewSchema = z.object({
  bookingId: z.uuid("Agendamento inválido."),
  rating: z.number().int().min(1, "Dê uma nota de 1 a 5.").max(5, "Dê uma nota de 1 a 5."),
  comment: z.string().trim().max(500, "Use no máximo 500 caracteres.").default(""),
});
export type ReviewInput = z.input<typeof reviewSchema>;

export const bookingIdSchema = z.uuid("Agendamento inválido.");
