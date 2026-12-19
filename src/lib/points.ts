import type { AccountLevel, LessonLevel } from "@/types/database";

/** Espelha a coluna gerada lessons.price_points. */
export const LESSON_PRICE: Record<LessonLevel, number> = {
  basica: 15,
  intermediaria: 30,
  avancada: 50,
};

export const LESSON_LEVEL_LABEL: Record<LessonLevel, string> = {
  basica: "Básica",
  intermediaria: "Intermediária",
  avancada: "Avançada",
};

export const ACCOUNT_LEVEL_LABEL: Record<AccountLevel, string> = {
  basico: "Básico",
  intermediario: "Intermediário",
  avancado: "Avançado",
};

/** Níveis de aula que cada nível de conta pode oferecer (espelha check_lesson_level). */
export const ALLOWED_LESSON_LEVELS: Record<AccountLevel, LessonLevel[]> = {
  basico: ["basica"],
  intermediario: ["basica", "intermediaria"],
  avancado: ["basica", "intermediaria", "avancada"],
};

/** Regra para subir de nível (espelha recompute_account_level). */
export const LEVEL_RULES = {
  intermediario: { hoursTaught: 5, lessonsPublished: 3, minRating: 4.0 },
  avancado: { hoursTaught: 20, lessonsPublished: 6, minRating: 4.5 },
} as const;

export const WELCOME_BONUS = 100;
