"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginScreen } from "@/components/screens/login-screen";

/** Login sem senha: link mágico por e-mail ou conta Google. Visual: LoginScreen (UI/UX). */
export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const redirectTo = () => {
    const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    return `${site}/auth/callback?next=${encodeURIComponent(next)}`;
  };

  async function sendMagicLink(address: string) {
    setStatus("sending");
    const { error } = await createClient().auth.signInWithOtp({
      email: address,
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

  return (
    <LoginScreen
      onEmail={(value) => void sendMagicLink(value)}
      onGoogle={signInWithGoogle}
      status={status}
      error={error}
      notice={notice ?? (isSupabaseConfigured ? undefined : "Configure o Supabase no .env.local para testar o login.")}
      disabled={!isSupabaseConfigured}
    />
  );
}
