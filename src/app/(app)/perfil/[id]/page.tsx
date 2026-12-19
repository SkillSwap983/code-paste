import { notFound, redirect } from "next/navigation";
import { PublicProfileScreen } from "@/components/screens/public-profile-screen";
import { toClassVM } from "@/components/screens/adapters";
import { listLessons } from "@/lib/data/lessons";
import { getProfile, getSessionUser } from "@/lib/data/profile";

export async function generateMetadata({ params }: PageProps<"/perfil/[id]">) {
  const { id } = await params;
  const p = await getProfile(id);
  return { title: p?.full_name ?? "Perfil" };
}

export default async function Page({ params }: PageProps<"/perfil/[id]">) {
  const { id } = await params;
  const user = await getSessionUser();
  if (user?.id === id) redirect("/perfil");
  const [p, lessons] = await Promise.all([getProfile(id), listLessons({ limit: 50 })]);
  if (!p) notFound();
  const s = p.stats;

  return (
    <PublicProfileScreen
      profile={{
        id: p.id,
        name: p.full_name || "Usuário",
        headline: p.course ?? undefined,
        location: [p.institution, p.city].filter(Boolean).join(", ") || undefined,
        avatarUrl: p.avatar_url,
        bio: p.bio,
        level: p.account_level,
        rating: Number(s?.avg_rating ?? 0),
        reviewsCount: s?.review_count ?? 0,
        hoursTaught: Math.floor((s?.minutes_taught ?? 0) / 60),
        learners: s?.learners_count ?? 0,
        teaches: p.skills.filter((k) => k.kind === "ensina").map((k) => k.name),
        learns: p.skills.filter((k) => k.kind === "aprende").map((k) => k.name),
      }}
      classes={lessons.filter((l) => l.mentor_id === id).map((l) => toClassVM(l, s?.learners_count ?? 0))}
    />
  );
}
