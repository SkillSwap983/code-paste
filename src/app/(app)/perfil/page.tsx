import { ProfileScreen } from "@/components/screens/profile-screen";
import { toCurrentUserVM, toHistoryItemVM, toSkillVMs } from "@/components/screens/adapters";
import { mockUser } from "@/components/screens/mock-data";
import { getMyBalance, getMyProfile, getMyTransactions, getProfile } from "@/lib/data/profile";

export const metadata = { title: "Meu perfil" };

export default async function Page() {
  const me = await getMyProfile();
  // Sem Supabase configurado (só visual): mostra o perfil de exemplo.
  if (!me) {
    return <ProfileScreen user={mockUser} stats={{ taught: 0, learned: 0, rating: null }} teaches={[]} learns={[]} history={[]} />;
  }

  const [full, balance, transactions] = await Promise.all([getProfile(me.id), getMyBalance(), getMyTransactions()]);
  const stats = full?.stats ?? null;
  const skills = full?.skills ?? [];
  // Aulas feitas = reservas que não foram devolvidas. Troca por listMyBookings quando a leitura de agendamentos entrar.
  const reserved = transactions.filter((t) => t.kind === "reserva").length;
  const refunded = transactions.filter((t) => t.kind === "estorno").length;

  return (
    <ProfileScreen
      user={toCurrentUserVM(me, balance, stats)}
      stats={{
        taught: stats?.lessons_taught ?? 0,
        learned: Math.max(0, reserved - refunded),
        rating: stats && stats.review_count > 0 ? stats.avg_rating : null,
      }}
      teaches={toSkillVMs(skills, "ensina")}
      learns={toSkillVMs(skills, "aprende")}
      history={transactions.map(toHistoryItemVM)}
      addSkillHref="/aulas/minhas"
    />
  );
}
