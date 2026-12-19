import type { MyBookingVM } from "./bookings-screen";

const at = (hoursFromNow: number) => new Date(Date.now() + hoursFromNow * 3_600_000).toISOString();
const none = { canCancel: false, canConfirm: false, canReportNoShow: false, canReview: false };

/** Agendamentos de exemplo cobrindo cada estado da tela (para /design/agendamentos). */
export const mockBookings: MyBookingVM[] = [
  { id: "b1", classId: "c1", classTitle: "UI/UX Design para Iniciantes", role: "aprendiz", other: { id: "i1", name: "Carlos Mendes" }, startsAt: at(26), durationMin: 60, points: 15, format: "videochamada", meetingUrl: "https://meet.google.com/abc-defg-hij", status: "agendada", confirmedByMe: false, confirmedByOther: false, permissions: { ...none, canCancel: true } },
  { id: "b2", classId: "c6", classTitle: "Python do Zero: Lógica e Sintaxe", role: "mentor", other: { id: "u2", name: "Júlia Rocha" }, startsAt: at(-0.5), durationMin: 60, points: 15, format: "chat", conversationId: "k1", status: "agendada", confirmedByMe: false, confirmedByOther: true, permissions: { ...none, canConfirm: true } },
  { id: "b3", classId: "c4", classTitle: "Inglês para o Mercado de Trabalho", role: "aprendiz", other: { id: "i2", name: "Mariana Lima" }, startsAt: at(-50), durationMin: 60, points: 15, format: "videochamada", status: "concluida", confirmedByMe: true, confirmedByOther: true, permissions: { ...none, canReview: true } },
  { id: "b4", classId: "c2", classTitle: "Figma do Zero ao Avançado", role: "aprendiz", other: { id: "i1", name: "Carlos Mendes" }, startsAt: at(-120), durationMin: 90, points: 30, format: "videochamada", status: "cancelada", confirmedByMe: false, confirmedByOther: false, permissions: none },
];
