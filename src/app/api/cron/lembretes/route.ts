import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, getUserEmail } from "@/lib/admin";
import { sendEmail } from "@/lib/email/send";
import { reminderEmail } from "@/lib/email/templates";

/**
 * Lembrete diário (Vercel Cron, ver vercel.json: 11:00 UTC = 8h em Brasília).
 * Manda um e-mail para aprendiz e mentor de cada aula agendada para as próximas 24 horas.
 * A Vercel envia "Authorization: Bearer <CRON_SECRET>".
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "SUPABASE_SECRET_KEY ausente" }, { status: 500 });

  const now = new Date();
  const until = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const { data: bookings, error } = await admin
    .from("bookings")
    .select("*")
    .eq("status", "agendada")
    .gte("starts_at", now.toISOString())
    .lt("starts_at", until.toISOString())
    .limit(200);
  if (error) {
    console.error("[cron] lembretes", error);
    return NextResponse.json({ error: "db" }, { status: 500 });
  }
  if (!bookings?.length) return NextResponse.json({ sent: 0 });

  const lessonIds = [...new Set(bookings.map((b) => b.lesson_id))];
  const userIds = [...new Set(bookings.flatMap((b) => [b.learner_id, b.mentor_id]))];
  const [lessons, people] = await Promise.all([
    admin.from("lessons").select("id, title").in("id", lessonIds),
    admin.from("profiles").select("id, full_name").in("id", userIds),
  ]);
  const title = new Map((lessons.data ?? []).map((l) => [l.id, l.title]));
  const name = new Map((people.data ?? []).map((p) => [p.id, p.full_name || "Alguém"]));
  const emails = new Map<string, string | null>();
  for (const id of userIds) emails.set(id, await getUserEmail(admin, id));

  let sent = 0;
  for (const b of bookings) {
    for (const role of ["aprendiz", "mentor"] as const) {
      const me = role === "aprendiz" ? b.learner_id : b.mentor_id;
      const other = role === "aprendiz" ? b.mentor_id : b.learner_id;
      const to = emails.get(me);
      if (!to) continue;
      const ok = await sendEmail(
        reminderEmail(to, {
          bookingId: b.id,
          lessonTitle: title.get(b.lesson_id) ?? "aula",
          startsAt: b.starts_at,
          otherName: name.get(other) ?? "Alguém",
          role,
          meetingUrl: b.meeting_url,
        }),
      );
      if (ok) sent++;
    }
  }
  return NextResponse.json({ sent });
}
