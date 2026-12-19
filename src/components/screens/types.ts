/**
 * Formatos de dados que as telas recebem. As frentes de dados (Supabase)
 * convertem as linhas do banco para estes tipos antes de renderizar.
 */
import type { AccountLevel, LessonLevel as ClassLevel } from "@/types/database";

export interface CategoryVM {
  slug: string;
  name: string;
  emoji: string;
}

export interface ClassVM {
  id: string;
  title: string;
  level: ClassLevel;
  points: number;
  durationMin: number;
  category: string;
  coverUrl?: string | null;
  rating: number;
  reviewsCount: number;
  instructor: InstructorVM;
  description?: string;
  outcomes?: string[];
}

export interface InstructorVM {
  id: string;
  name: string;
  headline: string;
  avatarUrl?: string | null;
  rating: number;
  reviewsCount: number;
  students: number;
  level: AccountLevel;
}

export interface ReviewVM {
  id: string;
  author: string;
  rating: number;
  text: string;
}

export interface BookingVM {
  id: string;
  classTitle: string;
  instructorName: string;
  startsAt: string; // ISO
  durationMin: number;
  points: number;
  status: "pendente" | "confirmada" | "concluida" | "cancelada";
}

export interface CurrentUserVM {
  id: string;
  name: string;
  headline?: string;
  location?: string;
  avatarUrl?: string | null;
  points: number;
  level: AccountLevel;
  /** Progresso até o próximo nível (ex.: horas ensinadas 2/5). Omitir no nível máximo. */
  levelProgress?: { nextLevel: AccountLevel; label: string; value: number; max: number };
}

export interface ConversationVM {
  id: string;
  with: { name: string; avatarUrl?: string | null; online?: boolean };
  lastMessage: string;
  lastAt: string; // rótulo já formatado: "10:32", "Ontem", "Seg"
  unread: number;
}

export interface MessageVM {
  id: string;
  mine: boolean;
  text: string;
  at: string; // "10:32"
}

export interface SkillVM {
  id: string;
  name: string;
  points?: number;
}

export interface HistoryItemVM {
  id: string;
  title: string;
  date: string;
  points: number;
  kind: "ganho" | "gasto";
}
