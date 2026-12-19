import "server-only";
import { createAdminClient, getUserEmail } from "@/lib/admin";
import { sendEmail } from "./send";
import { bookingCancelledEmail, newBookingEmail } from "./templates";

/**
 * Avisos por e-mail ligados a agendamentos. Rodam depois da resposta (after), então
 * nunca atrasam nem quebram a ação do usuário. Sem chave secreta ou SMTP, não fazem nada.
 */

async function loadBooking(bookingId: string) {
  const admin = createAdminClient();
  if (!admin) return null;
  const { data: b } = await admin.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (!b) return null;
  const [lesson, people] = await Promise.all([
    admin.from("lessons").select("title").eq("id", b.lesson_id).maybeSingle(),
    admin.from("profiles").select("id, full_name").in("id", [b.learner_id, b.mentor_id]),
  ]);
  const name = (id: string) => people.data?.find((p) => p.id === id)?.full_name || "Alguém";
  return { admin, b, title: lesson.data?.title ?? "aula", name };
}

/** Avisa o mentor que a aula foi agendada. */
export async function notifyNewBooking(bookingId: string) {
  const ctx = await loadBooking(bookingId);
  if (!ctx) return;
  const to = await getUserEmail(ctx.admin, ctx.b.mentor_id);
  if (!to) return;
  await sendEmail(
    newBookingEmail(to, {
      bookingId,
      lessonTitle: ctx.title,
      startsAt: ctx.b.starts_at,
      otherName: ctx.name(ctx.b.learner_id),
      questions: ctx.b.questions,
    }),
  );
}

/** Avisa a outra pessoa que a aula foi cancelada. */
export async function notifyCancelled(bookingId: string, cancelledBy: string) {
  const ctx = await loadBooking(bookingId);
  if (!ctx) return;
  const otherId = cancelledBy === ctx.b.learner_id ? ctx.b.mentor_id : ctx.b.learner_id;
  const to = await getUserEmail(ctx.admin, otherId);
  if (!to) return;
  await sendEmail(
    bookingCancelledEmail(to, {
      bookingId,
      lessonTitle: ctx.title,
      startsAt: ctx.b.starts_at,
      otherName: ctx.name(cancelledBy),
    }),
  );
}
