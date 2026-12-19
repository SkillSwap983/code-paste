import Link from "next/link";
import { CalendarClock, GraduationCap, Plus } from "lucide-react";
import { Badge, Card, EmptyState, LevelBadge, TopBar } from "@/components/ui";
import type { LessonLevel } from "@/types/database";
import { AppShell } from "./app-shell";

export interface MyLessonVM {
  id: string;
  title: string;
  level: LessonLevel;
  points: number;
  isActive: boolean;
  openSlots: number;
  nextSlot: string | null;
}

/** Aulas que a pessoa oferece como mentora, com atalho para horários. */
export function MyLessonsScreen({ lessons }: { lessons: MyLessonVM[] }) {
  return (
    <AppShell className="pb-28">
      <TopBar
        title="Minhas aulas"
        backHref="/perfil"
        right={
          <Link href="/aulas/nova" aria-label="Nova aula" className="bg-cta shadow-cta flex size-11 items-center justify-center rounded-full text-white">
            <Plus aria-hidden className="size-5" />
          </Link>
        }
      />
      <main className="space-y-3 px-5 pt-4 md:px-0">
        {lessons.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="size-8" />}
            title="Você ainda não oferece aulas"
            text="Ensine o que você sabe e ganhe pontos para aprender outras coisas."
            action={
              <Link href="/aulas/nova" className="bg-cta shadow-cta inline-flex h-11 items-center rounded-2xl px-5 font-bold text-white">
                Criar minha primeira aula
              </Link>
            }
          />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {lessons.map((l) => (
              <li key={l.id}>
                <Card className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/aulas/${l.id}`} className="font-extrabold hover:underline">
                      {l.title}
                    </Link>
                    {!l.isActive && <Badge tone="neutral">Pausada</Badge>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                    <LevelBadge level={l.level} />
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock aria-hidden className="size-4" />
                      {l.openSlots === 0
                        ? "Sem horários livres"
                        : `${l.openSlots} livre${l.openSlots > 1 ? "s" : ""} · próximo ${new Date(l.nextSlot!).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}`}
                    </span>
                  </div>
                  <Link href={`/aulas/${l.id}/horarios`} className="inline-flex h-9 items-center rounded-xl bg-brand-100 px-4 text-sm font-bold text-brand-700">
                    Gerenciar horários
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </main>
    </AppShell>
  );
}
