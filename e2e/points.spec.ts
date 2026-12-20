import { expect, test } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { balanceOf, createTestUser, type TestUser } from "./helpers/supabase";

/**
 * Fluxo de pontos contra o Supabase local de verdade (Auth + RLS + funções),
 * chamando o banco como o app chama: cada usuário com a própria sessão.
 */

async function createLessonWithSlot(mentor: TestUser, hoursFromNow = 48) {
  const { data: lesson, error } = await mentor.client
    .from("lessons")
    .insert({ mentor_id: mentor.id, title: "Violão para iniciantes", category_id: 1, level: "basica" })
    .select("id, price_points")
    .single();
  if (error) throw error;

  const startsAt = new Date(Date.now() + hoursFromNow * 3_600_000).toISOString();
  const { data: slot, error: slotError } = await mentor.client
    .from("lesson_slots")
    .insert({ lesson_id: lesson.id, starts_at: startsAt })
    .select("id")
    .single();
  if (slotError) throw slotError;
  return { lessonId: lesson.id, price: lesson.price_points, slotId: slot.id };
}

test.describe("Pontos", () => {
  test("cadastro ganha 100 pontos de boas-vindas", async () => {
    const user = await createTestUser("novato");
    expect(await balanceOf(user)).toBe(100);
  });

  test("agendar reserva os pontos e cancelar devolve", async () => {
    const mentor = await createTestUser("mentora");
    const learner = await createTestUser("aprendiz");
    const { slotId, price } = await createLessonWithSlot(mentor);
    expect(price).toBe(15);

    const { data: bookingId, error } = await learner.client.rpc("book_slot", { p_slot_id: slotId });
    expect(error).toBeNull();
    expect(await balanceOf(learner)).toBe(100 - price);

    const { error: cancelError } = await learner.client.rpc("cancel_booking", { p_booking_id: bookingId! });
    expect(cancelError).toBeNull();
    expect(await balanceOf(learner)).toBe(100);
    expect(await balanceOf(mentor)).toBe(100);
  });

  test("horário já reservado não pode ser reservado de novo", async () => {
    const mentor = await createTestUser("mentor");
    const first = await createTestUser("primeira");
    const second = await createTestUser("segundo");
    const { slotId } = await createLessonWithSlot(mentor);

    expect((await first.client.rpc("book_slot", { p_slot_id: slotId })).error).toBeNull();
    const { error } = await second.client.rpc("book_slot", { p_slot_id: slotId });
    expect(error?.message).toBe("Este horário já foi reservado");
    expect(await balanceOf(second)).toBe(100);
  });

  test("mentor não agenda a própria aula", async () => {
    const mentor = await createTestUser("mentor");
    const { slotId } = await createLessonWithSlot(mentor);
    const { error } = await mentor.client.rpc("book_slot", { p_slot_id: slotId });
    expect(error?.message).toBe("Você não pode agendar a própria aula");
  });

  test("ninguém escreve direto no extrato de pontos", async () => {
    const user = await createTestUser("espertinho");
    // os tipos já proíbem isso no app; aqui forçamos para provar que o banco também recusa
    const { error } = await (user.client as unknown as SupabaseClient)
      .from("point_transactions")
      .insert({ user_id: user.id, amount: 1000, kind: "bonus_boas_vindas" });
    expect(error).not.toBeNull();
    expect(await balanceOf(user)).toBe(100);
  });
});
