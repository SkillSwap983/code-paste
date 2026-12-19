"use client";

import { useState, type FormEvent } from "react";
import { MailCheck, Mail } from "lucide-react";
import { Button, Input } from "@/components/ui";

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
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"
      />
    </svg>
  );
}

/** Entrar ou criar conta sem senha: link mágico por e-mail ou Google. */
export function LoginScreen({
  onEmail,
  onGoogle,
  status = "idle",
  error,
  notice,
  disabled,
}: LoginScreenProps) {
  const [email, setEmail] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onEmail?.(email.trim());
  }

  return (
    <div className="bg-hero mx-auto flex min-h-dvh w-full max-w-[480px] flex-col md:grid md:max-w-none md:grid-cols-[1.1fr_1fr]">
      <header className="px-6 pt-14 pb-10 text-center text-white md:flex md:flex-col md:justify-center md:px-16 md:py-16 md:text-left lg:px-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/icon-192.png"
          alt=""
          width={88}
          height={88}
          className="mx-auto size-22 rounded-3xl shadow-xl ring-4 ring-white/20 md:mx-0"
        />
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:mt-8 md:text-5xl">
          SkillSwap
        </h1>
        <p className="mt-1 text-white/90 md:mt-3 md:text-xl">
          Aprenda. Ensine. Cresça juntos.
        </p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-bold md:hidden">
          <li className="rounded-full bg-white/15 px-3 py-1">
            Troque habilidades
          </li>
          <li className="rounded-full bg-white/15 px-3 py-1">Sem dinheiro</li>
          <li className="rounded-full bg-white/15 px-3 py-1">100 pts grátis</li>
        </ul>
        <ul className="mt-10 hidden max-w-md space-y-5 md:block">
          {[
            [
              "🤝",
              "Troque conhecimento, não dinheiro",
              "Ensine o que você sabe e use os pontos para aprender algo novo.",
            ],
            [
              "🎁",
              "100 pontos de boas-vindas",
              "Dá para começar a aprender hoje, antes mesmo de ensinar.",
            ],
            [
              "💬",
              "Aulas por vídeo ou chat",
              "Combine o horário com quem ensina, do jeito que for melhor.",
            ],
          ].map(([emoji, title, text]) => (
            <li key={title} className="flex gap-4">
              <span
                aria-hidden
                className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl"
              >
                {emoji}
              </span>
              <span>
                <strong className="block">{title}</strong>
                <span className="text-sm text-white/85">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </header>

      <main className="rounded-t-sheet flex-1 bg-card px-6 pt-7 pb-10 md:flex md:items-center md:justify-center md:rounded-none md:px-12">
        <div className="w-full md:max-w-md">
          {status === "sent" ? (
            <div
              className="flex flex-col items-center py-6 text-center"
              role="status"
            >
              <div
                aria-hidden
                className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success"
              >
                <MailCheck className="size-8" />
              </div>
              <h2 className="mt-4 text-2xl font-extrabold">
                Confira seu e-mail
              </h2>
              <p className="mt-2 text-muted">
                Enviamos um link de acesso para{" "}
                <strong className="text-ink">{email}</strong>. Abra no mesmo
                aparelho para entrar.
              </p>
              <Button
                variant="ghost"
                className="mt-6"
                onClick={() => onEmail?.(email)}
              >
                Reenviar link
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-extrabold">
                Bem-vindo <span aria-hidden>👋</span>
              </h2>
              <p className="mt-1 text-muted">
                Entre ou crie sua conta. Quem é novo ganha 100 pontos para
                começar.
              </p>

              {notice && (
                <p
                  role="alert"
                  className="mt-5 rounded-2xl bg-points-soft px-4 py-3 text-sm font-medium text-points"
                >
                  {notice}
                </p>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-6 flex flex-col gap-4"
              >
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
                  error={
                    status === "error"
                      ? error ||
                        "Não foi possível enviar o link. Tente de novo."
                      : undefined
                  }
                  disabled={disabled}
                />
                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  loading={status === "sending"}
                  disabled={disabled}
                >
                  Receber link de acesso
                </Button>
              </form>

              <div className="my-6 flex items-center gap-3 text-xs text-muted">
                <span className="h-px flex-1 bg-line" /> ou{" "}
                <span className="h-px flex-1 bg-line" />
              </div>
              <Button
                variant="outline"
                size="lg"
                fullWidth
                onClick={onGoogle}
                disabled={disabled}
              >
                <GoogleIcon /> Continuar com Google
              </Button>
              <p className="mt-8 text-center text-xs text-muted">
                Ao continuar, você concorda com os Termos de Uso e a Política de
                Privacidade.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
