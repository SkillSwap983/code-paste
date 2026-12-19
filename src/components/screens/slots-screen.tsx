"use client";

import { useState } from "react";
import { CalendarPlus, Trash2, X } from "lucide-react";
import { Button, Card, EmptyState, Input, TopBar } from "@/components/ui";
import { AppShell } from "./app-shell";

export interface SlotsScreenProps {
  lessonTitle: string;
  lessonHref: string;
  /** Horários livres já publicados (ISO). */
  slots: { id: string; startsAt: string }[];
  /** Recebe os novos horários em ISO com fuso. */
  onAdd?: (startsAt: string[]) => void;
  onRemove?: (id: string) => void;
  pending?: boolean;
  error?: string;
}

const fmt = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" })} · ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
};

/** Mentor publica e remove horários livres de uma aula. */
export function SlotsScreen({ lessonTitle, lessonHref, slots, onAdd, onRemove, pending, error }: SlotsScreenProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [draft, setDraft] = useState<string[]>([]);
  const [localError, setLocalError] = useState("");

  function addDraft() {
    if (!date || !time) {
      setLocalError("Escolha dia e horário.");
      return;
    }
    const d = new Date(`${date}T${time}`);
    if (Number.isNaN(d.getTime()) || d.getTime() <= Date.now()) {
      setLocalError("Escolha um horário no futuro.");
      return;
    }
    const iso = d.toISOString();
    if (draft.includes(iso) || slots.some((s) => new Date(s.startsAt).getTime() === d.getTime())) {
      setLocalError("Esse horário já está na lista.");
      return;
    }
    if (draft.length >= 20) {
      setLocalError("No máximo 20 horários por vez.");
      return;
    }
    setDraft([...draft, iso].sort());
    setLocalError("");
  }

  return (
    <AppShell className="pb-10">
      <TopBar title="Horários" subtitle={lessonTitle} backHref={lessonHref} />
      <main className="space-y-6 px-5 pt-4 lg:grid lg:grid-cols-[340px_1fr] lg:items-start lg:gap-8 lg:space-y-0 md:px-0">
        <Card className="space-y-3 p-4 lg:sticky lg:top-6">
          <p className="font-extrabold">Adicionar horários</p>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Dia" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Input label="Hora" type="time" step={900} value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          {localError && <p className="text-xs font-semibold text-danger">{localError}</p>}
          <Button variant="secondary" fullWidth onClick={addDraft}>
            <CalendarPlus aria-hidden className="size-4" /> Incluir na lista
          </Button>

          {draft.length > 0 && (
            <>
              <ul aria-label="Horários a publicar" className="space-y-2">
                {draft.map((iso) => (
                  <li key={iso} className="flex items-center justify-between rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold">
                    {fmt(iso)}
                    <button type="button" aria-label={`Tirar ${fmt(iso)}`} onClick={() => setDraft(draft.filter((x) => x !== iso))} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-brand-100">
                      <X aria-hidden className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <Button
                fullWidth
                loading={pending}
                onClick={() => {
                  onAdd?.(draft);
                  setDraft([]);
                }}
              >
                Publicar {draft.length} {draft.length === 1 ? "horário" : "horários"}
              </Button>
            </>
          )}
        </Card>

        <section aria-labelledby="open-slots" className="space-y-3">
          {error && (
            <p role="alert" className="rounded-2xl bg-danger/10 p-3 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <h2 id="open-slots" className="mb-3 text-lg font-extrabold">
            Horários livres ({slots.length})
          </h2>
          {slots.length === 0 ? (
            <EmptyState icon={<CalendarPlus className="size-8" />} title="Nenhum horário livre" text="Publique horários para que as pessoas possam agendar." />
          ) : (
            <ul className="space-y-2">
              {slots.map((s) => (
                <li key={s.id}>
                  <Card className="flex items-center justify-between p-3">
                    <span className="text-sm font-bold">{fmt(s.startsAt)}</span>
                    <button
                      type="button"
                      aria-label={`Remover ${fmt(s.startsAt)}`}
                      disabled={pending}
                      onClick={() => onRemove?.(s.id)}
                      className="flex size-10 items-center justify-center rounded-full text-muted hover:bg-brand-100 hover:text-danger disabled:opacity-40"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </button>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </AppShell>
  );
}
