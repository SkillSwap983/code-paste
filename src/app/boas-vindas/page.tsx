import { requireUserForOnboarding } from "@/lib/data/profile";
import { OnboardingForm } from "./onboarding-form";

export const metadata = { title: "Boas-vindas" };

/**
 * Categorias de supabase/migrations/..._categories.sql.
 * Trocar por listCategories() (src/lib/data/lessons.ts) quando o catálogo do backend entrar na main.
 */
const CATEGORIES = [
  { id: 1, name: "Tecnologia", emoji: "💻" },
  { id: 2, name: "Design", emoji: "🎨" },
  { id: 3, name: "Idiomas", emoji: "🌍" },
  { id: 4, name: "Negócios", emoji: "📊" },
  { id: 5, name: "Música", emoji: "🎵" },
  { id: 6, name: "Foto/Vídeo", emoji: "📸" },
  { id: 7, name: "Saúde", emoji: "🏋️" },
  { id: 8, name: "Escrita", emoji: "✏️" },
];

export default async function Page() {
  const profile = await requireUserForOnboarding();
  return <OnboardingForm initialName={profile?.full_name ?? ""} categories={CATEGORIES} />;
}
