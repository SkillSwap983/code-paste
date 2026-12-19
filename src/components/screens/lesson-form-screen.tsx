"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle, Video } from "lucide-react";
import { Button, Input, LEVEL_INFO, Textarea, TopBar } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import type { LessonFormat, LessonLevel } from "@/types/database";
import { AppShell } from "./app-shell";

export interface LessonFormValues {
  title: string;
  description: string;
  topics: string[];
  categoryId: number;
  level: LessonLevel;
  durationMinutes: 30 | 60 | 90 | 120;
  formats: LessonFormat[];
  meetingUrl: string;
}

export interface LessonFormScreenProps {
  categories: { id: number; name: string; emoji: string }[];
  /** Níveis que o nível da conta permite oferecer. */
  allowedLevels: LessonLevel[];
  initial?: Partial<LessonFormValues>;
  title?: string;
  submitLabel?: string;
  backHref?: string;
  onSubmit?: (values: LessonFormValues) => void;
  pending?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

const DURATIONS = [30, 60, 90, 120] as const;

/** Criar ou editar uma aula (mentor). */
export function LessonFormScreen({
  categories,
  allowedLevels,
  initial = {},
  title = "Nova aula",
  submitLabel = "Publicar aula",
  backHref = "/aulas/minhas",
  onSubmit,
  pending,
  error,
  fieldErrors = {},
}: LessonFormScreenProps) {
  const [v, setV] = useState<LessonFormValues>({
    title: "",
    description: "",
    topics: [],
    categoryId: 0,
    level: "basica",
    durationMinutes: 60,
    formats: ["videochamada"],
    meetingUrl: "",
    ...initial,
  });
  const [topicsText, setTopicsText] = useState((initial.topics ?? []).join("\n"));
  const set = <K extends keyof LessonFormValues>(k: K, value: LessonFormValues[K]) => setV((x) => ({ ...x, [k]: value }));

  function toggleFormat(f: LessonFormat) {
    set("formats", v.formats.includes(f) ? v.formats.filter((x) => x !== f) : [...v.formats, f]);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const topics = topicsText
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);
    onSubmit?.({ ...v, topics });
  }

  const pill = (active: boolean) =>
    cn(
      "h-10 rounded-full border px-4 text-sm font-semibold transition disabled:opacity-40",
      active ? "border-transparent bg-brand-500 text-white shadow-cta" : "border-line bg-card text-muted hover:bg-brand-50",
    );

  return (
    <AppShell className="pb-10">
      <TopBar title={title} backHref={backHref} />
      <form onSubmit={submit} className="space-y-5 px-5 pt-4 md:max-w-2xl md:px-0" noValidate>
        <Input label="Título" required value={v.title} onChange={(e) => set("title", e.target.value)} error={fieldErrors.title} maxLength={100} placeholder="Ex.: Excel para iniciantes" />

        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Categoria</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c.id} type="button" aria-pressed={v.categoryId === c.id} onClick={() => set("categoryId", c.id)} className={pill(v.categoryId === c.id)}>
                <span aria-hidden>{c.emoji}</span> {c.name}
              </button>
            ))}
          </div>
          {fieldErrors.categoryId && <p className="mt-1 text-xs text-danger">{fieldErrors.categoryId}</p>}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Nível e preço</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(LEVEL_INFO) as LessonLevel[]).map((lvl) => {
              const allowed = allowedLevels.includes(lvl);
              return (
                <button key={lvl} type="button" disabled={!allowed} aria-pressed={v.level === lvl} onClick={() => set("level", lvl)} className={pill(v.level === lvl)}>
                  {LEVEL_INFO[lvl].label} · {LEVEL_INFO[lvl].points} pts
                </button>
              );
            })}
          </div>
          {allowedLevels.length < 3 && <p className="mt-1 text-xs text-muted">Níveis mais altos liberam conforme você ensina e recebe boas avaliações.</p>}
          {fieldErrors.level && <p className="mt-1 text-xs text-danger">{fieldErrors.level}</p>}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Duração</legend>
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((d) => (
              <button key={d} type="button" aria-pressed={v.durationMinutes === d} onClick={() => set("durationMinutes", d)} className={pill(v.durationMinutes === d)}>
                {d} min
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Formato</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={v.formats.includes("videochamada")} onClick={() => toggleFormat("videochamada")} className={pill(v.formats.includes("videochamada"))}>
              <Video aria-hidden className="mr-1 inline size-4" /> Videochamada
            </button>
            <button type="button" aria-pressed={v.formats.includes("chat")} onClick={() => toggleFormat("chat")} className={pill(v.formats.includes("chat"))}>
              <MessageCircle aria-hidden className="mr-1 inline size-4" /> Chat
            </button>
          </div>
          {fieldErrors.formats && <p className="mt-1 text-xs text-danger">{fieldErrors.formats}</p>}
        </fieldset>

        {v.formats.includes("videochamada") && (
          <Input
            label="Link da videochamada"
            type="url"
            inputMode="url"
            placeholder="https://meet.google.com/..."
            hint="Um link fixo do Google Meet ou Jitsi que você usa nas aulas."
            value={v.meetingUrl}
            onChange={(e) => set("meetingUrl", e.target.value)}
            error={fieldErrors.meetingUrl}
          />
        )}

        <Textarea label="Descrição" value={v.description} onChange={(e) => set("description", e.target.value)} error={fieldErrors.description} maxLength={2000} rows={4} placeholder="Para quem é a aula e como ela funciona." />
        <Textarea
          label="O que a pessoa vai aprender"
          hint="Um tópico por linha (até 10)."
          value={topicsText}
          onChange={(e) => setTopicsText(e.target.value)}
          error={fieldErrors.topics}
          rows={4}
        />

        {error && (
          <p role="alert" className="rounded-2xl bg-danger/10 p-3 text-sm font-semibold text-danger">
            {error}
          </p>
        )}
        <Button type="submit" fullWidth size="lg" loading={pending}>
          {submitLabel}
        </Button>
      </form>
    </AppShell>
  );
}
