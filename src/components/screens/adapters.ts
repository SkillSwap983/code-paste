/**
 * Converte o que as leituras do backend (src/lib/data) devolvem para os formatos das telas.
 * Só funções puras: dá para usar em Server e Client Components.
 */
import { LEVEL_RULES } from "@/lib/points";
import type { AccountLevel, MentorStats, PointKind, PointTransaction, Profile, UserSkill } from "@/types/database";
import type { CurrentUserVM, HistoryItemVM, SkillVM } from "./types";

/** Emoji de cada categoria (slugs de supabase/migrations/..._categories.sql). */
export const CATEGORY_EMOJI: Record<string, string> = {
  tecnologia: "💻",
  design: "🎨",
  idiomas: "🌍",
  negocios: "📊",
  musica: "🎵",
  "foto-video": "📸",
  saude: "🏋️",
  escrita: "✏️",
};

export const categoryEmoji = (slug: string) => CATEGORY_EMOJI[slug] ?? "✨";

const NEXT_LEVEL: Record<AccountLevel, Exclude<AccountLevel, "basico"> | null> = {
  basico: "intermediario",
  intermediario: "avancado",
  avancado: null,
};

/** Progresso até o próximo nível pela regra que está mais longe de ser cumprida (horas ensinadas ou aulas publicadas). */
export function levelProgress(level: AccountLevel, stats: MentorStats | null): CurrentUserVM["levelProgress"] {
  const next = NEXT_LEVEL[level];
  if (!next) return undefined;
  const rule = LEVEL_RULES[next];
  const hours = Math.floor((stats?.minutes_taught ?? 0) / 60);
  const published = stats?.lessons_published ?? 0;
  const hoursPct = hours / rule.hoursTaught;
  const publishedPct = published / rule.lessonsPublished;
  return hoursPct <= publishedPct
    ? { nextLevel: next, label: `${Math.min(hours, rule.hoursTaught)}/${rule.hoursTaught} h ensinadas`, value: hours, max: rule.hoursTaught }
    : { nextLevel: next, label: `${Math.min(published, rule.lessonsPublished)}/${rule.lessonsPublished} aulas publicadas`, value: published, max: rule.lessonsPublished };
}

export function toCurrentUserVM(profile: Profile, balance: number, stats: MentorStats | null): CurrentUserVM {
  return {
    id: profile.id,
    name: profile.full_name || "Você",
    headline: profile.course ?? undefined,
    location: [profile.institution, profile.city].filter(Boolean).join(", ") || undefined,
    avatarUrl: profile.avatar_url,
    points: balance,
    level: profile.account_level,
    levelProgress: levelProgress(profile.account_level, stats),
  };
}

export function toSkillVMs(skills: UserSkill[], kind: UserSkill["kind"]): SkillVM[] {
  return skills.filter((s) => s.kind === kind).map((s) => ({ id: s.id, name: s.name }));
}

const TRANSACTION_TITLE: Record<PointKind, string> = {
  bonus_boas_vindas: "Bônus de boas-vindas",
  reserva: "Aula reservada",
  estorno: "Pontos devolvidos",
  pagamento: "Aula dada",
};

export function toHistoryItemVM(t: PointTransaction): HistoryItemVM {
  return {
    id: String(t.id),
    title: TRANSACTION_TITLE[t.kind] ?? "Movimentação",
    date: new Date(t.created_at).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" }),
    points: Math.abs(t.amount),
    kind: t.amount >= 0 ? "ganho" : "gasto",
  };
}
