"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { authed } from "@/lib/auth";
import { notifyCancelled, notifyNewBooking } from "@/lib/email/notify";
import { fail, fromDbError, fromZodError, NOT_LOGGED_IN, ok, type ActionResult } from "@/lib/result";
import {
  bookingIdSchema,
  bookSlotSchema,
  reviewSchema,
  type BookSlotInput,
  type ReviewInput,
} from "@/lib/validation/bookings";
import type { BookingStatus } from "@/types/database";

/**
 * Agendamento e pontos. Tudo passa pelas funções do banco (book_slot, cancel_booking...),
 * que conferem saldo, horário e permissões numa transação. Aqui só validamos e traduzimos erros.
 */

function refresh() {
  revalidatePath("/", "layout");
}

export async function bookSlot(input: BookSlotInput): Promise<ActionResult<{ bookingId: string }>> {
  const parsed = bookSlotSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { data, error } = await supabase.rpc("book_slot", {
    p_slot_id: parsed.data.slotId,
    p_format: parsed.data.format,
    p_questions: parsed.data.questions,
  });
  if (error) return fromDbError(error, "bookSlot");

  after(() => notifyNewBooking(data));
  refresh();
  return ok({ bookingId: data });
}

export async function cancelBooking(bookingId: string): Promise<ActionResult> {
  if (!bookingIdSchema.safeParse(bookingId).success) return fail("Agendamento inválido.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { error } = await supabase.rpc("cancel_booking", { p_booking_id: bookingId });
  if (error) return fromDbError(error, "cancelBooking");

  after(() => notifyCancelled(bookingId, user.id));
  refresh();
  return ok();
}

/** "Aula realizada". Quando os dois confirmam, o status vira concluida e o mentor recebe. */
export async function confirmBooking(bookingId: string): Promise<ActionResult<{ status: BookingStatus }>> {
  if (!bookingIdSchema.safeParse(bookingId).success) return fail("Agendamento inválido.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { data, error } = await supabase.rpc("confirm_booking", { p_booking_id: bookingId });
  if (error) return fromDbError(error, "confirmBooking");

  refresh();
  return ok({ status: data });
}

export async function reportNoShow(bookingId: string): Promise<ActionResult<{ status: BookingStatus }>> {
  if (!bookingIdSchema.safeParse(bookingId).success) return fail("Agendamento inválido.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { data, error } = await supabase.rpc("report_no_show", { p_booking_id: bookingId });
  if (error) return fromDbError(error, "reportNoShow");

  refresh();
  return ok({ status: data });
}

export async function submitReview(input: ReviewInput): Promise<ActionResult<{ reviewId: string }>> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { data, error } = await supabase.rpc("submit_review", {
    p_booking_id: parsed.data.bookingId,
    p_rating: parsed.data.rating,
    p_comment: parsed.data.comment,
  });
  if (error) {
    if (error.code === "23505") return fail("Você já avaliou esta aula.");
    return fromDbError(error, "submitReview");
  }

  refresh();
  return ok({ reviewId: data });
}
