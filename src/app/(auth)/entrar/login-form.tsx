"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Login sem senha: link mágico por e-mail ou conta Google. Visual final fica com UI/UX. */
export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const redirectTo = () => {
    const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    return `${site}/auth/callback?next=${encodeURIComponent(next)}`;
  };

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo() },
    });
    if (error) {
      setError(error.message);
      setStatus("error");
    } else {
      setStatus("sent");
    }
  }

  async function signInWithGoogle() {
    await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
  }

  if (!isSupabaseConfigured) {
    return <p className="text-sm">Configure o Supabase no .env.local para testar o login.</p>;
  }

  if (status === "sent") {
    return <p className="text-sm">Enviamos um link de acesso para {email}. Abra seu e-mail para entrar.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={sendMagicLink} className="flex flex-col gap-2">
        <label htmlFor="email" className="text-xs font-semibold uppercase">E-mail</label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border px-3 py-2"
          placeholder="voce@email.com"
        />
        <button type="submit" disabled={status === "sending"} className="rounded-lg bg-primary px-3 py-2 font-semibold text-white">
          {status === "sending" ? "Enviando..." : "Receber link de acesso"}
        </button>
      </form>
      {status === "error" && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="button" onClick={signInWithGoogle} className="rounded-lg border px-3 py-2">
        Entrar com Google
      </button>
    </div>
  );
}
