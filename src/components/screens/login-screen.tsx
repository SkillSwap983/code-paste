"use client";

import { useState, type FormEvent } from "react";
import { MailCheck, Mail } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { AppShell } from "./app-shell";

export type LoginStatus = "idle" | "sending" | "sent" | "error";

export interface LoginScreenProps {
  /** Envia o link mágico para o e-mail. */
  onEmail?: (email: string) => void;
  onGoogle?: () => void;
  status?: LoginStatus;
  error?: string;
  /** Aviso no topo do formulário (ex.: link expirado, Supabase não configurado). */
  notice?: string;
  disabled?: boolean;
}

function GoogleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

/** Entrar ou criar conta sem senha: link mágico por e-mail ou Google. */
export function LoginScreen({ onEmail, onGoogle, status = "idle", error, notice, disabled }: LoginScreenProps) {
  const [email, setEmail] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onEmail?.(email.trim());
  }

  return (
    <AppShell className="bg-hero flex flex-col md:my-8 md:min-h-0 md:overflow-hidden md:rounded-[2.75rem] md:shadow-2xl">
      <header className="px-6 pt-14 pb-10 text-center text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={88} height={88} className="mx-auto size-22 rounded-3xl shadow-xl ring-4 ring-white/20" />
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight">SkillSwap</h1>
        <p className="mt-1 text-white/90">Aprenda. Ensine. Cresça juntos.</p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-bold">
          <li className="rounded-full bg-white/15 px-3 py-1">Troque habilidades</li>
          <li className="rounded-full bg-white/15 px-3 py-1">Sem dinheiro</li>
          <li className="rounded-full bg-white/15 px-3 py-1">100 pts grátis</li>
        </ul>
      </header>

      <main className="rounded-t-sheet flex-1 bg-card px-6 pt-7 pb-10">
        {status === "sent" ? (
          <div className="flex flex-col items-center py-6 text-center" role="status">
            <div aria-hidden className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
              <MailCheck className="size-8" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold">Confira seu e-mail</h2>
            <p className="mt-2 text-muted">
              Enviamos um link de acesso para <strong className="text-ink">{email}</strong>. Abra no mesmo aparelho para entrar.
            </p>
            <Button variant="ghost" className="mt-6" onClick={() => onEmail?.(email)}>
              Reenviar link
            </Button>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold">
              Bem-vindo <span aria-hidden>👋</span>
            </h2>
            <p className="mt-1 text-muted">Entre ou crie sua conta. Quem é novo ganha 100 pontos para começar.</p>

            {notice && (
              <p role="alert" className="mt-5 rounded-2xl bg-points-soft px-4 py-3 text-sm font-medium text-points">
                {notice}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <Input
                name="email"
                type="email"
                label="E-mail"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="size-4" />}
                placeholder="voce@email.com"
                hint="Sem senha: você recebe um link para entrar."
                error={status === "error" ? error || "Não foi possível enviar o link. Tente de novo." : undefined}
                disabled={disabled}
              />
              <Button type="submit" size="lg" fullWidth loading={status === "sending"} disabled={disabled}>
                Receber link de acesso
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-line" /> ou <span className="h-px flex-1 bg-line" />
            </div>
            <Button variant="outline" size="lg" fullWidth onClick={onGoogle} disabled={disabled}>
              <GoogleIcon /> Continuar com Google
            </Button>
            <p className="mt-8 text-center text-xs text-muted">
              Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.
            </p>
          </>
        )}
      </main>
    </AppShell>
  );
}
