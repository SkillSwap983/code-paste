/**
 * Converte o que as leituras do backend (src/lib/data) devolvem para os formatos das telas.
 * Só funções puras: dá para usar em Server e Client Components.
 */
import { LEVEL_RULES } from "@/lib/points";
import type {
  AccountLevel,
  Booking,
  Category,
  Conversation,
  Lesson,
  MentorStats,
  Message,
  PointKind,
  PointTransaction,
  Profile,
  Review,
  UserSkill,
} from "@/types/database";
import type { MyBookingVM } from "./bookings-screen";
import type {
  BookingVM,
  CategoryVM,
  ClassVM,
  ConversationVM,
  CurrentUserVM,
  HistoryItemVM,
  InstructorVM,
  MessageVM,
  ReviewVM,
  SkillVM,
} from "./types";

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
    ? { nextLevel: next, label: "horas ensinadas", value: Math.min(hours, rule.hoursTaught), max: rule.hoursTaught }
    : { nextLevel: next, label: "aulas publicadas", value: Math.min(published, rule.lessonsPublished), max: rule.lessonsPublished };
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

/* ---------- Aulas ---------- */

type Mentor = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  account_level: AccountLevel;
  avg_rating: number;
  review_count: number;
};
type LessonLike = Lesson & { mentor: Mentor | null; category: Category | null };

export function toCategoryVM(c: Category): CategoryVM {
  return { slug: c.slug, name: c.name, emoji: categoryEmoji(c.slug) };
}

export function toInstructorVM(m: Mentor, headline = "", students = 0): InstructorVM {
  return {
    id: m.id,
    name: m.full_name || "Mentor",
    headline,
    avatarUrl: m.avatar_url,
    rating: Number(m.avg_rating) || 0,
    reviewsCount: m.review_count,
    students,
    level: m.account_level,
  };
}

export function toClassVM(l: LessonLike, students = 0): ClassVM {
  const mentor: Mentor = l.mentor ?? {
    id: l.mentor_id,
    full_name: "Mentor",
    avatar_url: null,
    account_level: "basico",
    avg_rating: 0,
    review_count: 0,
  };
  return {
    id: l.id,
    title: l.title,
    level: l.level,
    points: l.price_points,
    durationMin: l.duration_minutes,
    category: l.category?.name ?? "",
    rating: Number(mentor.avg_rating) || 0,
    reviewsCount: mentor.review_count,
    instructor: toInstructorVM(mentor, l.category?.name ?? "", students),
    description: l.description || undefined,
    outcomes: l.topics?.length ? l.topics : undefined,
  };
}

/** Mentores únicos das aulas, com as categorias que ensinam como subtítulo. Ordena pela nota. */
export function instructorsFromLessons(lessons: LessonLike[]): InstructorVM[] {
  const byId = new Map<string, { mentor: Mentor; cats: Set<string> }>();
  for (const l of lessons) {
    if (!l.mentor) continue;
    const entry = byId.get(l.mentor.id) ?? { mentor: l.mentor, cats: new Set<string>() };
    if (l.category) entry.cats.add(l.category.name);
    byId.set(l.mentor.id, entry);
  }
  return [...byId.values()]
    .map(({ mentor, cats }) => toInstructorVM(mentor, [...cats].join(" · ")))
    .sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
}

export function toReviewVM(r: Review & { reviewer_name: string }): ReviewVM {
  return { id: r.id, author: r.reviewer_name || "Aprendiz", rating: r.rating, text: r.comment };
}

/* ---------- Agendamentos ---------- */

type BookingLike = Booking & {
  role: "aprendiz" | "mentor";
  lesson_title: string;
  other: { id: string; full_name: string; avatar_url: string | null } | null;
  permissions: MyBookingVM["permissions"];
};

export function toMyBookingVM(b: BookingLike, conversationId?: string | null): MyBookingVM {
  const mine = b.role === "aprendiz" ? b.learner_confirmed_at : b.mentor_confirmed_at;
  const theirs = b.role === "aprendiz" ? b.mentor_confirmed_at : b.learner_confirmed_at;
  return {
    id: b.id,
    classId: b.lesson_id,
    classTitle: b.lesson_title || "Aula",
    role: b.role,
    other: { id: b.other?.id ?? "", name: b.other?.full_name || "Usuário", avatarUrl: b.other?.avatar_url },
    startsAt: b.starts_at,
    durationMin: b.duration_minutes,
    points: b.price_points,
    format: b.format,
    meetingUrl: b.meeting_url,
    conversationId,
    status: b.status,
    confirmedByMe: !!mine,
    confirmedByOther: !!theirs,
    permissions: b.permissions,
  };
}

/** Cartão "Próxima aula" do início. */
export function toNextBookingVM(b: BookingLike): BookingVM {
  return {
    id: b.id,
    classTitle: b.lesson_title || "Aula",
    instructorName: b.role === "aprendiz" ? b.other?.full_name || "Mentor" : `Você ensina ${b.other?.full_name ?? ""}`.trim(),
    startsAt: b.starts_at,
    durationMin: b.duration_minutes,
    points: b.price_points,
    status: "confirmada",
  };
}

/* ---------- Chat ---------- */

const TIME = { hour: "2-digit", minute: "2-digit" } as const;

/** "10:32" hoje, "Ontem", dia da semana nesta semana, senão "12/03". */
export function chatTimeLabel(iso: string, now: Date = new Date()) {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86_400_000);
  if (diff <= 0) return d.toLocaleTimeString("pt-BR", TIME);
  if (diff === 1) return "Ontem";
  if (diff < 7) {
    const w = d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
    return w.charAt(0).toUpperCase() + w.slice(1);
  }
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

type ConversationLike = Conversation & {
  other: { id: string; full_name: string; avatar_url: string | null } | null;
  last_message: Pick<Message, "body" | "sender_id" | "created_at"> | null;
  unread: number;
};

export function toConversationVM(c: ConversationLike, myId: string): ConversationVM {
  const last = c.last_message;
  return {
    id: c.id,
    with: { name: c.other?.full_name || "Usuário", avatarUrl: c.other?.avatar_url },
    lastMessage: last ? `${last.sender_id === myId ? "Você: " : ""}${last.body}` : "Conversa iniciada",
    lastAt: chatTimeLabel(last?.created_at ?? c.last_message_at),
    unread: c.unread,
  };
}

export function toMessageVM(m: Message, myId: string | null): MessageVM {
  return { id: String(m.id), mine: m.sender_id === myId, text: m.body, at: new Date(m.created_at).toLocaleTimeString("pt-BR", TIME) };
}

/** Primeira aula ainda não terminada (a lista já vem em ordem de início). */
export function pickNextBooking<T extends Pick<Booking, "starts_at" | "duration_minutes">>(list: T[], now = Date.now()): T | undefined {
  return list.find((b) => new Date(b.starts_at).getTime() + b.duration_minutes * 60_000 > now);
}
