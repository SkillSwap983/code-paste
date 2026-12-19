"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authed } from "@/lib/auth";
import { fail, fromDbError, fromZodError, NOT_LOGGED_IN, ok, type ActionResult } from "@/lib/result";

/** Denúncia e bloqueio. A equipe lê as denúncias pelo painel do Supabase. */

const reportSchema = z.object({
  reportedUserId: z.uuid().optional(),
  bookingId: z.uuid().optional(),
  reason: z.string().trim().min(5, "Conte em poucas palavras o que aconteceu.").max(1000, "Use no máximo 1000 caracteres."),
});
export type ReportInput = z.input<typeof reportSchema>;

export async function reportUser(input: ReportInput): Promise<ActionResult> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);
  if (parsed.data.reportedUserId === user.id) return fail("Você não pode denunciar a si mesmo.");

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    reported_user_id: parsed.data.reportedUserId ?? null,
    booking_id: parsed.data.bookingId ?? null,
    reason: parsed.data.reason,
  });
  if (error) return fromDbError(error, "reportUser");
  return ok();
}

export async function blockUser(userId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(userId).success) return fail("Usuário inválido.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);
  if (userId === user.id) return fail("Você não pode bloquear a si mesmo.");

  const { error } = await supabase
    .from("user_blocks")
    .upsert({ blocker_id: user.id, blocked_id: userId }, { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true });
  if (error) return fromDbError(error, "blockUser");
  revalidatePath("/", "layout");
  return ok();
}

export async function unblockUser(userId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(userId).success) return fail("Usuário inválido.");
  const { supabase, user } = await authed();
  if (!user) return fail(NOT_LOGGED_IN);

  const { error } = await supabase.from("user_blocks").delete().eq("blocker_id", user.id).eq("blocked_id", userId);
  if (error) return fromDbError(error, "unblockUser");
  revalidatePath("/", "layout");
  return ok();
}
