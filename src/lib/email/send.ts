import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * Envio de e-mail por SMTP do Gmail do projeto (decisão B6, revisada em 19/12/2026: sem domínio próprio).
 * Trocar de provedor depois = mudar só este arquivo.
 * Sem SMTP_USER/SMTP_PASSWORD (ex.: desenvolvimento), só registra no log e não envia.
 */

export type Email = { to: string; subject: string; html: string; text: string };

let transporter: Transporter | null = null;

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!user || !pass) return null;
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user, pass },
  });
  return transporter;
}

export async function sendEmail(email: Email): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.info(`[email] SMTP não configurado; não enviado: "${email.subject}" para ${email.to}`);
    return false;
  }
  try {
    await t.sendMail({
      from: { name: process.env.SMTP_FROM_NAME || "SkillSwap", address: process.env.SMTP_USER! },
      ...email,
    });
    return true;
  } catch (error) {
    console.error("[email] falha ao enviar", email.subject, error);
    return false;
  }
}
