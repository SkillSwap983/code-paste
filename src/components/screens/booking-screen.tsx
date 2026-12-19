"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Video,
} from "lucide-react";
import { Button, Card, PointsBadge, Textarea, TopBar } from "@/components/ui";
import { AppShell } from "./app-shell";
import type { ClassVM } from "./types";
import { cn } from "@/components/ui/cn";

export type BookingFormat = "video" | "chat";

export interface BookingRequest {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  format: BookingFormat;
  notes: string;
}

export interface BookingScreenProps {
  cls: ClassVM;
  /** Horários oferecidos pelo instrutor para um dia (YYYY-MM-DD). */
  slotsFor: (date: string) => { time: string; available: boolean }[];
  onConfirm?: (req: BookingRequest) => void;
  loading?: boolean;
  error?: string;
  /** Mostra a tela de sucesso quando o agendamento foi criado. */
  confirmed?: boolean;
  startDate?: Date;
}

const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function BookingScreen({
  cls,
  slotsFor,
  onConfirm,
  loading,
  error,
  confirmed,
  startDate,
}: BookingScreenProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [format, setFormat] = useState<BookingFormat>("video");
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const days = useMemo(() => {
    const base = startDate ? new Date(startDate) : new Date();
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return d;
    });
  }, [startDate, weekOffset]);

  const rawMonth = days[0].toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  const monthLabel = rawMonth.charAt(0).toUpperCase() + rawMonth.slice(1);
  const slots = date ? slotsFor(date) : [];
  const selectedDate = date
    ? (days.find((d) => toKey(d) === date) ?? new Date(`${date}T12:00`))
    : null;
  const canConfirm = !!date && !!time;

  if (confirmed && selectedDate && time) {
    return (
      <AppShell className="flex flex-col items-center justify-center px-6 text-center">
        <div
          aria-hidden
          className="flex size-20 items-center justify-center rounded-full bg-success-soft text-success"
        >
          <CalendarCheck className="size-10" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold">Pedido enviado!</h1>
        <p className="mt-2 text-muted">
          {cls.instructor.name} vai confirmar sua aula de{" "}
          {selectedDate.toLocaleDateString("pt-BR", {
            day: "numeric",
            month: "long",
          })}{" "}
          às {time}. Os {cls.points} pontos ficam reservados até a aula
          acontecer.
        </p>
        <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
          <Link
            href="/agendamentos"
            className="bg-cta shadow-cta flex h-12 items-center justify-center rounded-2xl font-bold text-white"
          >
            Ver meus agendamentos
          </Link>
          <Link
            href="/chat"
            className="flex h-12 items-center justify-center rounded-2xl bg-brand-100 font-bold text-brand-700"
          >
            Falar com o instrutor
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell className="pb-10">
      <TopBar title="Agendar aula particular" />
      <main className="space-y-6 px-5 pt-4 md:px-0 md:pt-6">
        <Card className="p-4 md:max-w-xl">
          <p className="font-extrabold">{cls.title}</p>
          <p className="text-sm text-muted">
            com {cls.instructor.name} • {cls.durationMin} min
          </p>
          <PointsBadge points={cls.points} className="mt-2" />
        </Card>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start lg:gap-8">
          <div className="space-y-6">
            <fieldset>
              <legend className="mb-2 font-extrabold">Formato da aula</legend>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    {
                      value: "video",
                      icon: Video,
                      title: "Videochamada",
                      sub: "Link do Meet",
                    },
                    {
                      value: "chat",
                      icon: MessageCircle,
                      title: "Chat ao vivo",
                      sub: "No app",
                    },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.value}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-2xl border-2 bg-card p-3 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-300",
                      format === opt.value
                        ? "border-brand-500"
                        : "border-transparent shadow-card",
                    )}
                  >
                    <input
                      type="radio"
                      name="format"
                      value={opt.value}
                      checked={format === opt.value}
                      onChange={() => setFormat(opt.value)}
                      className="sr-only"
                    />
                    <opt.icon aria-hidden className="size-5 text-brand-600" />
                    <span className="text-sm font-bold">{opt.title}</span>
                    <span className="text-xs text-muted">{opt.sub}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <div className="mb-2 flex items-center justify-between">
                <legend className="font-extrabold">{monthLabel}</legend>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Semana anterior"
                    disabled={weekOffset === 0}
                    onClick={() => setWeekOffset((w) => w - 1)}
                    className="flex size-9 items-center justify-center rounded-full border border-line bg-card disabled:opacity-40"
                  >
                    <ChevronLeft aria-hidden className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Próxima semana"
                    onClick={() => setWeekOffset((w) => w + 1)}
                    className="flex size-9 items-center justify-center rounded-full border border-line bg-card"
                  >
                    <ChevronRight aria-hidden className="size-4" />
                  </button>
                </div>
              </div>
              <div
                className="grid grid-cols-7 gap-1"
                role="radiogroup"
                aria-label="Dia"
              >
                {days.map((d) => {
                  const key = toKey(d);
                  const selected = key === date;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={d.toLocaleDateString("pt-BR", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                      onClick={() => {
                        setDate(key);
                        setTime(null);
                      }}
                      className={cn(
                        "flex flex-col items-center rounded-2xl py-2 transition",
                        selected
                          ? "bg-brand-500 text-white shadow-cta"
                          : "hover:bg-brand-100",
                      )}
                    >
                      <span
                        className={cn(
                          "text-[11px] capitalize",
                          selected ? "text-white/85" : "text-muted",
                        )}
                      >
                        {d
                          .toLocaleDateString("pt-BR", { weekday: "short" })
                          .replace(".", "")}
                      </span>
                      <span className="text-lg font-extrabold">
                        {d.getDate()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 font-extrabold">
                Horários disponíveis
              </legend>
              {!date ? (
                <p className="text-sm text-muted">
                  Escolha um dia para ver os horários.
                </p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-muted">
                  Sem horários neste dia. Tente outro dia.
                </p>
              ) : (
                <div
                  className="grid grid-cols-4 gap-2"
                  role="radiogroup"
                  aria-label="Horário"
                >
                  {slots.map((s) => {
                    const selected = s.time === time;
                    return (
                      <button
                        key={s.time}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={!s.available}
                        onClick={() => setTime(s.time)}
                        className={cn(
                          "h-11 rounded-full text-sm font-semibold transition",
                          selected
                            ? "bg-brand-500 text-white shadow-cta"
                            : s.available
                              ? "bg-card text-ink shadow-card hover:bg-brand-100"
                              : "bg-transparent text-subtle line-through",
                        )}
                      >
                        {s.time}
                        {!s.available && (
                          <span className="sr-only"> (indisponível)</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>

            <Textarea
              label="Dúvidas específicas (opcional)"
              placeholder="Conte o que você quer aprender ou as dúvidas que quer tirar nesta aula..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              className="bg-card shadow-card"
            />
          </div>
          <aside className="space-y-4 lg:sticky lg:top-20">
            <Card className="space-y-2 p-4 text-sm">
              <Row
                label="Data"
                value={
                  selectedDate
                    ? selectedDate.toLocaleDateString("pt-BR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "—"
                }
              />
              <Row label="Horário" value={time ? `${time}h` : "—"} />
              <Row label="Duração" value={`${cls.durationMin} minutos`} />
              <Row
                label="Formato"
                value={format === "video" ? "Videochamada" : "Chat ao vivo"}
              />
              <div className="flex justify-between border-t border-line pt-2 font-extrabold">
                <span>Total</span>
                <span className="text-points">★ {cls.points} pts</span>
              </div>
            </Card>

            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
              >
                {error}
              </p>
            )}

            <Button
              size="lg"
              fullWidth
              disabled={!canConfirm}
              loading={loading}
              onClick={() =>
                date && time && onConfirm?.({ date, time, format, notes })
              }
            >
              {canConfirm ? "Confirmar agendamento" : "Escolha dia e horário"}
            </Button>
          </aside>
        </div>
      </main>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}
