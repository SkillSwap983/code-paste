import "server-only";
import { cache } from "react";
import { bookingPermissions, type BookingPermissions, type BookingRole } from "@/lib/bookings";
import { createClient } from "@/lib/supabase/server";
import type { Booking } from "@/types/database";
import { getSessionUser } from "./profile";

/** Leituras de agendamentos do usuário logado (o RLS só mostra os que envolvem a pessoa). */

export type PersonSummary = { id: string; full_name: string; avatar_url: string | null };

export type BookingItem = Booking & {
  role: BookingRole;
  lesson_title: string;
  other: PersonSummary | null;
  /** Conversa com a outra pessoa (o agendamento sempre abre uma). */
  conversation_id: string | null;
  has_review: boolean;
  permissions: BookingPermissions;
};

export type BookingFilters = {
  papel?: BookingRole | "todos";
  quando?: "proximas" | "passadas" | "todas";
  limit?: number;
};

async function enrich(rows: Booking[], userId: string): Promise<BookingItem[]> {
  if (!rows.length) return [];
  const supabase = await createClient();
  const otherIds = [...new Set(rows.map((b) => (b.learner_id === userId ? b.mentor_id : b.learner_id)))];
  const idList = otherIds.join(",");
  const [lessons, people, reviews, convs] = await Promise.all([
    supabase.from("lessons").select("id, title").in("id", [...new Set(rows.map((b) => b.lesson_id))]),
    supabase.from("profiles").select("id, full_name, avatar_url").in("id", otherIds),
    supabase.from("reviews").select("booking_id").in("booking_id", rows.map((b) => b.id)),
    // RLS já limita às conversas da pessoa; uma consulta para todas
    supabase.from("conversations").select("id, user_a, user_b").or(`user_a.in.(${idList}),user_b.in.(${idList})`),
  ]);
  const convByOther = new Map(
    (convs.data ?? []).map((c) => [c.user_a === userId ? c.user_b : c.user_a, c.id]),
  );
  const titles = new Map((lessons.data ?? []).map((l) => [l.id, l.title]));
  const peopleMap = new Map((people.data ?? []).map((p) => [p.id, p]));
  const reviewed = new Set((reviews.data ?? []).map((r) => r.booking_id));
  const now = new Date();

  return rows.map((b) => {
    const role: BookingRole = b.learner_id === userId ? "aprendiz" : "mentor";
    const hasReview = reviewed.has(b.id);
    return {
      ...b,
      role,
      lesson_title: titles.get(b.lesson_id) ?? "",
      other: peopleMap.get(role === "aprendiz" ? b.mentor_id : b.learner_id) ?? null,
      conversation_id: convByOther.get(role === "aprendiz" ? b.mentor_id : b.learner_id) ?? null,
      has_review: hasReview,
      permissions: bookingPermissions(b, role, hasReview, now),
    };
  });
}

export async function listMyBookings(filters: BookingFilters = {}): Promise<BookingItem[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const { papel = "todos", quando = "todas", limit = 50 } = filters;
  const supabase = await createClient();

  let query = supabase.from("bookings").select("*").limit(Math.min(limit, 100));
  if (papel === "aprendiz") query = query.eq("learner_id", user.id);
  else if (papel === "mentor") query = query.eq("mentor_id", user.id);
  else query = query.or(`learner_id.eq.${user.id},mentor_id.eq.${user.id}`);

  if (quando === "proximas") {
    // ainda abertas: futuras ou em andamento esperando confirmação
    query = query.eq("status", "agendada").order("starts_at", { ascending: true });
  } else if (quando === "passadas") {
    query = query.neq("status", "agendada").order("starts_at", { ascending: false });
  } else {
    query = query.order("starts_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) console.error("[db] listMyBookings", error);
  return enrich(data ?? [], user.id);
}

export const getBooking = cache(async (id: string): Promise<BookingItem | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
  if (error) console.error("[db] getBooking", error);
  if (!data) return null;
  const [item] = await enrich([data], user.id);
  return item;
});
