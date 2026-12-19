"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import {
  AccountLevelBadge,
  Avatar,
  Card,
  PointsBadge,
  Segmented,
} from "@/components/ui";
import { AppShell } from "./app-shell";
import type { CurrentUserVM, HistoryItemVM, SkillVM } from "./types";
import { cn } from "@/components/ui/cn";

export interface ProfileScreenProps {
  user: CurrentUserVM;
  stats: { taught: number; learned: number; rating: number | null };
  teaches: SkillVM[];
  learns: SkillVM[];
  history: HistoryItemVM[];
  editHref?: string;
  addSkillHref?: string;
  initialTab?: Tab;
}

type Tab = "ensina" | "aprende" | "historico";

export function ProfileScreen({
  user,
  stats,
  teaches,
  learns,
  history,
  editHref = "/perfil/editar",
  addSkillHref = "/aulas/nova",
  initialTab = "ensina",
}: ProfileScreenProps) {
  const [tab, setTab] = useState<Tab>(initialTab);
  return (
    <AppShell>
      <header className="flex items-center justify-between px-5 pt-10 md:px-0">
        <h1 className="text-2xl font-extrabold md:text-3xl">Meu perfil</h1>
        <Link
          href={editHref}
          aria-label="Editar perfil"
          className="flex size-11 items-center justify-center rounded-full border border-line bg-card hover:bg-brand-100"
        >
          <Pencil aria-hidden className="size-4" />
        </Link>
      </header>

      <div className="md:mt-6 lg:grid lg:grid-cols-[320px_1fr] lg:items-start lg:gap-8">
        <div className="lg:sticky lg:top-6 md:rounded-3xl md:bg-card md:p-6 md:shadow-card">
          <section className="mt-4 flex flex-col items-center px-5 text-center md:mt-0 md:px-0">
            <div className="rounded-full bg-cta p-1">
              <Avatar
                name={user.name}
                src={user.avatarUrl}
                size="xl"
                className="rounded-full ring-4 ring-surface"
              />
            </div>
            <p className="mt-3 text-xl font-extrabold">{user.name}</p>
            {(user.headline || user.location) && (
              <p className="text-sm text-muted">
                {[user.headline, user.location].filter(Boolean).join(" • ")}
              </p>
            )}
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <AccountLevelBadge level={user.level} />
              <PointsBadge points={user.points} />
            </div>
          </section>

          <section
            aria-label="Estatísticas"
            className="mt-5 grid grid-cols-3 gap-3 px-5 md:px-0"
          >
            <Stat
              value={stats.taught}
              label="Aulas dadas"
              emoji="🎓"
              className="text-brand-600"
            />
            <Stat
              value={stats.learned}
              label="Aulas feitas"
              emoji="📖"
              className="text-success"
            />
            <Stat
              value={
                stats.rating !== null
                  ? stats.rating.toFixed(1).replace(".", ",")
                  : "—"
              }
              label="Avaliação"
              emoji="⭐"
              className="text-points"
            />
          </section>
        </div>
        <div>
          <div className="mt-6 px-5 md:px-0 lg:mt-0">
            <Segmented
              label="Seções do perfil"
              value={tab}
              onChange={setTab}
              options={[
                { value: "ensina", label: "Ensina" },
                { value: "aprende", label: "Aprende" },
                { value: "historico", label: "Histórico" },
              ]}
            />
          </div>

          <section className="px-5 pt-4 pb-4 md:px-0" aria-live="polite">
            {tab === "ensina" && (
              <>
                <p className="mb-3 text-sm text-muted">
                  Habilidades que você pode ensinar e ganhar pontos
                </p>
                <ul className="flex flex-wrap gap-2">
                  {teaches.map((s) => (
                    <li key={s.id}>
                      <SkillPill skill={s} sign="+" />
                    </li>
                  ))}
                  <li>
                    <Link
                      href={addSkillHref}
                      className="flex h-10 items-center gap-1 rounded-full border-2 border-dashed border-brand-300 px-4 text-sm font-bold text-brand-600 hover:bg-brand-100"
                    >
                      <Plus aria-hidden className="size-4" /> Adicionar
                    </Link>
                  </li>
                </ul>
              </>
            )}
            {tab === "aprende" && (
              <>
                <p className="mb-3 text-sm text-muted">
                  Habilidades que você quer aprender
                </p>
                {learns.length === 0 ? (
                  <p className="text-sm text-muted">
                    Nenhuma ainda. Use a busca para encontrar aulas.
                  </p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {learns.map((s) => (
                      <li key={s.id}>
                        <SkillPill skill={s} />
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
            {tab === "historico" && (
              <ul className="space-y-2">
                {history.length === 0 && (
                  <p className="text-sm text-muted">
                    Seu histórico de pontos aparece aqui.
                  </p>
                )}
                {history.map((h) => (
                  <li key={h.id}>
                    <Card className="flex items-center justify-between p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{h.title}</p>
                        <p className="text-xs text-muted">{h.date}</p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 text-sm font-extrabold",
                          h.kind === "ganho" ? "text-success" : "text-danger",
                        )}
                      >
                        {h.kind === "ganho" ? "+" : "−"}
                        {h.points} pts
                      </span>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({
  value,
  label,
  emoji,
  className,
}: {
  value: number | string;
  label: string;
  emoji: string;
  className?: string;
}) {
  return (
    <Card className="flex flex-col items-center px-2 py-3 text-center">
      <span aria-hidden className="text-xl">
        {emoji}
      </span>
      <span className={cn("text-2xl font-extrabold", className)}>{value}</span>
      <span className="text-[11px] leading-tight text-muted">{label}</span>
    </Card>
  );
}

function SkillPill({ skill, sign }: { skill: SkillVM; sign?: "+" }) {
  return (
    <span className="flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-bold shadow-card">
      <span aria-hidden className="size-2 rounded-full bg-success-bright" />
      {skill.name}
      {skill.points !== undefined && (
        <span className="text-xs font-semibold text-muted">
          {sign}
          {skill.points} pts
        </span>
      )}
    </span>
  );
}
