import type { Booking, BookingStatus } from "@/types/database";

/** Regras de tela do agendamento. Espelham as funções do banco; quem decide de verdade é o banco. */

/** Tempo após o início para poder registrar falta (espelha report_no_show). */
export const NO_SHOW_WAIT_MINUTES = 10;

export const BOOKING_STATUS_LABEL: Record<BookingStatus | "expirada", string> = {
  agendada: "Agendada",
  concluida: "Concluída",
  cancelada: "Cancelada",
  faltou_aprendiz: "Aprendiz faltou",
  faltou_mentor: "Mentor faltou",
  expirada: "Expirada",
};

export type BookingRole = "aprendiz" | "mentor";

export type BookingPermissions = {
  canCancel: boolean;
  canConfirm: boolean;
  canReportNoShow: boolean;
  canReview: boolean;
};

export function bookingPermissions(
  b: Pick<Booking, "status" | "starts_at" | "learner_confirmed_at" | "mentor_confirmed_at">,
  role: BookingRole,
  hasReview: boolean,
  now = new Date(),
): BookingPermissions {
  const start = new Date(b.starts_at);
  const open = b.status === "agendada";
  const myConfirmation = role === "aprendiz" ? b.learner_confirmed_at : b.mentor_confirmed_at;
  const otherConfirmation = role === "aprendiz" ? b.mentor_confirmed_at : b.learner_confirmed_at;
  return {
    canCancel: open && now < start,
    canConfirm: open && now >= start && !myConfirmation,
    canReportNoShow: open && now.getTime() >= start.getTime() + NO_SHOW_WAIT_MINUTES * 60_000 && !otherConfirmation,
    canReview: role === "aprendiz" && b.status === "concluida" && !hasReview,
  };
}
