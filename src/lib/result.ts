import type { PostgrestError } from "@supabase/supabase-js";
import type { z } from "zod";

/**
 * Retorno padrão das Server Actions (decisão B3 de docs/BACKEND.md).
 * A tela mostra `error` direto; `fieldErrors` marca campos do formulário.
 */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function ok(): ActionResult<void>;
export function ok<T>(data: T): ActionResult<T>;
export function ok<T>(data?: T): ActionResult<T | undefined> {
  return { ok: true, data };
}

export function fail(error: string, fieldErrors?: Record<string, string>): { ok: false; error: string; fieldErrors?: Record<string, string> } {
  return fieldErrors ? { ok: false, error, fieldErrors } : { ok: false, error };
}

export const NOT_LOGGED_IN = "Faça login para continuar.";
const GENERIC = "Algo deu errado. Tente de novo em instantes.";

/** Erro de validação do Zod → primeira mensagem de cada campo. */
export function fromZodError(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    fieldErrors[key] ??= issue.message;
  }
  return fail("Confira os campos destacados.", fieldErrors);
}

/**
 * Erro do Supabase → mensagem para o usuário.
 * As funções do banco já levantam mensagens em português (P0001, P0002, 28000): repassamos como vêm.
 */
export function fromDbError(error: PostgrestError | null | undefined, context?: string) {
  if (!error) return fail(GENERIC);
  switch (error.code) {
    case "P0001":
    case "P0002":
    case "28000":
      return fail(error.message);
    case "23505":
      return fail("Esse item já existe.");
    case "23514":
    case "22P02":
      return fail("Dados inválidos.");
    case "42501":
      return fail("Você não tem permissão para fazer isso.");
    default:
      console.error(`[db] ${context ?? "erro"}`, error);
      return fail(GENERIC);
  }
}
