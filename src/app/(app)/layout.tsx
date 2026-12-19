import { BottomNav } from "@/components/ui/bottom-nav";
import { SideNav } from "@/components/ui/side-nav";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Casca das telas logadas.
 * Celular: coluna única + barra inferior. Computador (md+): menu lateral fixo de 256px.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-surface md:pl-20 lg:pl-64">
      <SideNav />
      {!isSupabaseConfigured && (
        <p className="bg-points-soft p-2 text-center text-xs text-points">
          Supabase não configurado: copie .env.example para .env.local (ver README).
        </p>
      )}
      <div className="flex-1">{children}</div>
      <BottomNav />
    </div>
  );
}
