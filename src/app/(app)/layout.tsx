import { BottomNav } from "@/components/ui/bottom-nav";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { requireOnboardedUser } from "@/lib/data/profile";
import { getUnreadCount } from "@/lib/data/chat";

/** Casca das telas logadas: coluna de celular + barra inferior. */
export default async function AppLayout({ children }: LayoutProps<"/">) {
  // Sem login vai para /entrar; sem cadastro completo vai para /boas-vindas.
  const me = await requireOnboardedUser();
  const unread = me ? await getUnreadCount() : 0;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-surface">
      {!isSupabaseConfigured && (
        <p className="bg-points-soft p-2 text-center text-xs text-points">
          Supabase não configurado: copie .env.example para .env.local (ver README).
        </p>
      )}
      <div className="flex-1">{children}</div>
      <BottomNav unreadChats={unread} />
    </div>
  );
}
