import Link from "next/link";
import { CheckCircle2, Clock, Tag } from "lucide-react";
import { Avatar, Card, LevelBadge, Rating, TopBar } from "@/components/ui";
import { ClassCover, InstructorRow } from "@/components/cards";
import { AppShell } from "./app-shell";
import type { ClassVM, ReviewVM } from "./types";
import { cn } from "@/components/ui/cn";

export interface ClassDetailScreenProps {
  cls: ClassVM;
  balance: number;
  reviews: ReviewVM[];
  bookHref: string;
  /** true quando o próprio usuário é o instrutor da aula. */
  isOwner?: boolean;
}

export function ClassDetailScreen({ cls, balance, reviews, bookHref, isOwner }: ClassDetailScreenProps) {
  const enough = balance >= cls.points;
  return (
    <AppShell className="pb-28">
      <div className="relative">
        <div className="absolute inset-x-0 top-0 z-10">
          <TopBar transparent backHref="/buscar" />
        </div>
        <ClassCover category={cls.category} src={cls.coverUrl} className="h-60 w-full" emojiClassName="text-7xl" />
      </div>

      <main className="rounded-t-sheet relative -mt-6 space-y-6 bg-surface px-5 pt-6">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
            <LevelBadge level={cls.level} />
            <span className="flex items-center gap-1">
              <Clock aria-hidden className="size-3.5" /> {cls.durationMin} min
            </span>
            <span className="flex items-center gap-1">
              <Tag aria-hidden className="size-3.5" /> {cls.category}
            </span>
          </div>
          <h1 className="mt-2 text-2xl leading-tight font-extrabold">{cls.title}</h1>
          <Rating value={cls.rating} count={cls.reviewsCount} className="mt-2 text-sm" />
        </div>

        <Card className="flex items-center justify-between border border-points-soft bg-points-soft/60 p-4 shadow-none">
          <div>
            <p className="text-xs text-points">Custo desta aula</p>
            <p className="text-3xl font-extrabold text-points">
              ★ {cls.points} <span className="text-sm font-semibold">pontos</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Seu saldo</p>
            <p className={cn("text-xl font-extrabold", enough ? "text-success" : "text-danger")}>{balance} pts</p>
            <p className={cn("text-xs font-semibold", enough ? "text-success" : "text-danger")}>
              {enough ? "✓ Suficiente" : `Faltam ${cls.points - balance} pts`}
            </p>
          </div>
        </Card>

        {cls.description && (
          <section>
            <h2 className="mb-2 font-extrabold">Sobre esta aula</h2>
            <p className="text-[15px] leading-relaxed text-muted">{cls.description}</p>
          </section>
        )}

        {cls.outcomes && cls.outcomes.length > 0 && (
          <section>
            <h2 className="mb-2 font-extrabold">O que você vai aprender</h2>
            <ul className="space-y-2">
              {cls.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2 text-[15px] text-ink">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> {o}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h2 className="mb-2 font-extrabold">Instrutor</h2>
          <InstructorRow instructor={cls.instructor} href={`/perfil/${cls.instructor.id}`} />
        </section>

        <section>
          <h2 className="mb-2 font-extrabold">Avaliações</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted">Esta aula ainda não tem avaliações.</p>
          ) : (
            <ul className="space-y-3">
              {reviews.map((r) => (
                <li key={r.id}>
                  <Card className="flex gap-3 p-3">
                    <Avatar name={r.author} size="sm" />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold">{r.author}</p>
                        <Rating value={r.rating} />
                      </div>
                      <p className="mt-0.5 text-sm text-muted">{r.text}</p>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 px-5 pt-3 backdrop-blur">
        <div className="mx-auto max-w-[440px]">
          {isOwner ? (
            <p className="py-3 text-center text-sm font-semibold text-muted">Esta é uma aula sua.</p>
          ) : enough ? (
            <Link
              href={bookHref}
              className="bg-cta shadow-cta flex h-14 w-full items-center justify-center rounded-2xl font-bold text-white hover:brightness-110"
            >
              Agendar aula — ★ {cls.points} pts
            </Link>
          ) : (
            <Link
              href="/perfil?aba=ensina"
              className="flex h-14 w-full flex-col items-center justify-center rounded-2xl bg-brand-100 font-bold text-brand-700"
            >
              Pontos insuficientes
              <span className="text-xs font-semibold">Ensine uma habilidade para ganhar pontos</span>
            </Link>
          )}
        </div>
      </div>
    </AppShell>
  );
}
