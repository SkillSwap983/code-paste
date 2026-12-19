import { BottomNav } from "@/components/bottom-nav";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Casca das telas logadas: coluna de celular + barra inferior. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background">
      {!isSupabaseConfigured && (
        <p className="bg-yellow-100 p-2 text-center text-xs">
          Supabase não configurado: copie .env.example para .env.local (ver README).
        </p>
      )}
      <main className="flex-1">{children}</main>
      <BottomNav />
    </div>
  );
}
