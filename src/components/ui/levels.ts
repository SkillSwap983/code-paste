/**
 * Constantes de nível (sem "use client"), seguras para componentes de servidor.
 * Espelham src/lib/points.ts e o banco.
 */
import type { AccountLevel, LessonLevel } from "@/types/database";

export type LevelTone = "basic" | "mid" | "adv";

export type ClassLevel = LessonLevel;

export const LEVEL_INFO: Record<ClassLevel, { label: string; tone: LevelTone; points: number }> = {
  basica: { label: "Básica", tone: "basic", points: 15 },
  intermediaria: { label: "Intermediária", tone: "mid", points: 30 },
  avancada: { label: "Avançada", tone: "adv", points: 50 },
};

/** Nível da conta (espelha profiles.account_level). */
export const ACCOUNT_LEVEL_INFO: Record<AccountLevel, { label: string; emoji: string }> = {
  basico: { label: "Básico", emoji: "🌱" },
  intermediario: { label: "Intermediário", emoji: "🚀" },
  avancado: { label: "Avançado", emoji: "🏆" },
};

