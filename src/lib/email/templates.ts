import type { Email } from "./send";

/** Textos dos e-mails. HTML simples, que funciona em qualquer cliente de e-mail. */

const SITE = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function layout(title: string, paragraphs: string[], cta: { label: string; path: string }): Pick<Email, "html" | "text"> {
  const url = `${SITE()}${cta.path}`;
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f5f3ff;font-family:Arial,Helvetica,sans-serif;color:#1f1f2e">
<div style="max-width:480px;margin:0 auto;padding:24px">
<p style="font-size:20px;font-weight:bold;color:#6d28d9;margin:0 0 16px">SkillSwap</p>
<div style="background:#fff;border-radius:12px;padding:24px">
<h1 style="font-size:18px;margin:0 0 12px">${esc(title)}</h1>
${paragraphs.map((p) => `<p style="font-size:15px;line-height:1.5;margin:0 0 12px">${esc(p)}</p>`).join("\n")}
<p style="margin:20px 0 0"><a href="${esc(url)}" style="background:#6d28d9;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;display:inline-block;font-weight:bold">${esc(cta.label)}</a></p>
</div>
<p style="font-size:12px;color:#6b6b80;margin:16px 0 0">Você recebeu este e-mail porque tem uma conta no SkillSwap.</p>
</div></body></html>`;
  const text = `${title}\n\n${paragraphs.join("\n\n")}\n\n${cta.label}: ${url}\n`;
  return { html, text };
}

type BookingInfo = { bookingId: string; lessonTitle: string; startsAt: string; otherName: string };

export function newBookingEmail(to: string, b: BookingInfo & { questions: string }): Email {
  const subject = `Nova aula agendada: ${b.lessonTitle}`;
  const paragraphs = [
    `${b.otherName} agendou a sua aula "${b.lessonTitle}" para ${formatWhen(b.startsAt)}.`,
    ...(b.questions ? [`Dúvidas enviadas: ${b.questions}`] : []),
    "Os pontos ficam reservados e vão para você quando os dois confirmarem que a aula aconteceu.",
  ];
  return { to, subject, ...layout(subject, paragraphs, { label: "Ver agendamento", path: "/agendamentos" }) };
}

export function bookingCancelledEmail(to: string, b: BookingInfo): Email {
  const subject = `Aula cancelada: ${b.lessonTitle}`;
  const paragraphs = [
    `${b.otherName} cancelou a aula "${b.lessonTitle}" marcada para ${formatWhen(b.startsAt)}.`,
    "Se havia pontos reservados, eles já voltaram para quem agendou.",
  ];
  return { to, subject, ...layout(subject, paragraphs, { label: "Abrir o SkillSwap", path: "/agendamentos" }) };
}

export function reminderEmail(to: string, b: BookingInfo & { role: "aprendiz" | "mentor"; meetingUrl: string | null }): Email {
  const subject = `Lembrete de aula: ${b.lessonTitle}`;
  const paragraphs = [
    b.role === "aprendiz"
      ? `Sua aula "${b.lessonTitle}" com ${b.otherName} é ${formatWhen(b.startsAt)}.`
      : `Você dá a aula "${b.lessonTitle}" para ${b.otherName}: ${formatWhen(b.startsAt)}.`,
    ...(b.meetingUrl ? [`Link da videochamada: ${b.meetingUrl}`] : []),
    "Depois da aula, confirme no app que ela aconteceu.",
  ];
  return { to, subject, ...layout(subject, paragraphs, { label: "Ver agendamento", path: "/agendamentos" }) };
}
