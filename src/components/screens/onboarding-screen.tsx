"use client";

import { useState, type FormEvent } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import { Button, Input, ProgressBar, Textarea } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { AppShell } from "./app-shell";

export interface OnboardingCategory {
  id: number;
  name: string;
  emoji: string;
}

export interface OnboardingSkill {
  name: string;
  categoryId?: number | null;
}

/** Mesmo formato que completeOnboarding (src/lib/actions/profile.ts) recebe. */
export interface OnboardingValues {
  fullName: string;
  course: string;
  institution: string;
  city: string;
  bio: string;
  teaches: OnboardingSkill[];
  learns: OnboardingSkill[];
}

export interface OnboardingScreenProps {
  initialName?: string;
  categories: OnboardingCategory[];
  onSubmit?: (values: OnboardingValues) => void;
  pending?: boolean;
  error?: string;
  /** Erros por campo vindos do servidor (chaves: fullName, course, teaches, learns...). */
  fieldErrors?: Record<string, string>;
}

const STEPS = ["Sobre você", "O que você ensina", "O que quer aprender"] as const;
const MAX_SKILLS = 10;

/** Primeiro acesso: perfil básico e habilidades, em três passos curtos. */
export function OnboardingScreen({ initialName = "", categories, onSubmit, pending, error, fieldErrors = {} }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<OnboardingValues>({
    fullName: initialName,
    course: "",
    institution: "",
    city: "",
    bio: "",
    teaches: [],
    learns: [],
  });
  const [localError, setLocalError] = useState("");

  const set = <K extends keyof OnboardingValues>(key: K, value: OnboardingValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const last = step === STEPS.length - 1;

  function next(e: FormEvent) {
    e.preventDefault();
    setLocalError("");
    if (step === 0 && values.fullName.trim().length < 2) {
      setLocalError("Digite seu nome.");
      return;
    }
    if (!last) {
      setStep(step + 1);
      return;
    }
    if (values.teaches.length + values.learns.length === 0) {
      setLocalError("Adicione pelo menos uma habilidade que você ensina ou quer aprender.");
      return;
    }
    onSubmit?.(values);
  }

  // Erro do servidor num campo de outro passo: volta para ele.
  const serverStep = fieldErrors.fullName || fieldErrors.course || fieldErrors.institution || fieldErrors.city || fieldErrors.bio ? 0 : null;
  const shownError = localError || error;

  return (
    <AppShell className="flex flex-col px-5 pt-10 pb-8 md:px-0">
      <div className="flex w-full flex-1 flex-col md:mx-auto md:max-w-2xl">
      <header>
        <p className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600">
          <Sparkles aria-hidden className="size-4" /> Boas-vindas ao SkillSwap
        </p>
        <h1 className="mt-2 text-2xl font-extrabold">{STEPS[step]}</h1>
        <p className="mt-1 text-sm text-muted">
          Passo {step + 1} de {STEPS.length}. Você ganhou <strong className="text-points">100 pontos</strong> para começar a aprender.
        </p>
        <ProgressBar value={step + 1} max={STEPS.length} label="Progresso do cadastro" className="mt-4 bg-brand-100" />
      </header>

      <form onSubmit={next} className="mt-6 flex flex-1 flex-col gap-4" noValidate>
        {step === 0 && (
          <>
            <Input
              label="Seu nome"
              required
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => set("fullName", e.target.value)}
              error={fieldErrors.fullName}
              maxLength={80}
            />
            <Input label="Curso" placeholder="Ex.: Análise e Desenvolvimento de Sistemas" value={values.course} onChange={(e) => set("course", e.target.value)} error={fieldErrors.course} maxLength={80} />
            <Input label="Faculdade" value={values.institution} onChange={(e) => set("institution", e.target.value)} error={fieldErrors.institution} maxLength={120} />
            <Input label="Cidade" autoComplete="address-level2" value={values.city} onChange={(e) => set("city", e.target.value)} error={fieldErrors.city} maxLength={80} />
            <Textarea
              label="Sobre você (opcional)"
              placeholder="Conte em poucas linhas o que você curte e como gosta de ensinar."
              value={values.bio}
              onChange={(e) => set("bio", e.target.value)}
              error={fieldErrors.bio}
              maxLength={500}
            />
          </>
        )}

        {step === 1 && (
          <SkillPicker
            hint="Ensinando você ganha pontos. Pode ser qualquer coisa: Excel, violão, inglês, redação..."
            skills={values.teaches}
            onChange={(s) => set("teaches", s)}
            categories={categories}
            error={fieldErrors.teaches}
          />
        )}

        {step === 2 && (
          <SkillPicker
            hint="Vamos usar isso para sugerir aulas e pessoas para você."
            skills={values.learns}
            onChange={(s) => set("learns", s)}
            categories={categories}
            error={fieldErrors.learns}
          />
        )}

        {shownError && (
          <p role="alert" className="rounded-2xl bg-danger/10 p-3 text-sm font-semibold text-danger">
            {shownError}
            {serverStep !== null && step !== serverStep && (
              <button type="button" className="ml-1 underline" onClick={() => setStep(serverStep)}>
                Revisar dados
              </button>
            )}
          </p>
        )}

        <div className="mt-auto flex gap-3 pt-4">
          {step > 0 && (
            <Button variant="outline" size="lg" onClick={() => setStep(step - 1)} disabled={pending} className="shrink-0 px-6">
              Voltar
            </Button>
          )}
          <Button type="submit" size="lg" fullWidth loading={pending}>
            {last ? "Começar a usar" : step === 1 && values.teaches.length === 0 ? "Pular por agora" : "Continuar"}
          </Button>
        </div>
      </form>
      </div>
    </AppShell>
  );
}

function SkillPicker({
  hint,
  skills,
  onChange,
  categories,
  error,
}: {
  hint: string;
  skills: OnboardingSkill[];
  onChange: (skills: OnboardingSkill[]) => void;
  categories: OnboardingCategory[];
  error?: string;
}) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [localError, setLocalError] = useState("");
  const full = skills.length >= MAX_SKILLS;

  function add() {
    const clean = name.trim();
    if (clean.length < 2) {
      setLocalError("Mínimo de 2 caracteres.");
      return;
    }
    if (skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      setLocalError("Você já adicionou essa.");
      return;
    }
    onChange([...skills, { name: clean, categoryId }]);
    setName("");
    setCategoryId(null);
    setLocalError("");
  }

  const categoryName = (id?: number | null) => categories.find((c) => c.id === id);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{hint}</p>

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Input
            label="Habilidade"
            placeholder="Ex.: Python"
            value={name}
            maxLength={60}
            disabled={full}
            error={localError || error}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
        </div>
        <Button variant="secondary" size="md" onClick={add} disabled={full} aria-label="Adicionar habilidade" className="mb-px">
          <Plus aria-hidden className="size-5" />
        </Button>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Categoria (opcional)</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={categoryId === c.id}
              onClick={() => setCategoryId(categoryId === c.id ? null : c.id)}
              className={cn(
                "h-9 rounded-full border px-3 text-sm font-semibold transition",
                categoryId === c.id ? "border-transparent bg-brand-500 text-white" : "border-line bg-card text-muted hover:bg-brand-50",
              )}
            >
              <span aria-hidden>{c.emoji}</span> {c.name}
            </button>
          ))}
        </div>
      </fieldset>

      {skills.length > 0 && (
        <ul aria-label="Habilidades adicionadas" className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <li key={s.name}>
              <span className="flex h-10 items-center gap-2 rounded-full bg-card pr-1 pl-4 text-sm font-bold shadow-card">
                {categoryName(s.categoryId) && <span aria-hidden>{categoryName(s.categoryId)!.emoji}</span>}
                {s.name}
                <button
                  type="button"
                  aria-label={`Remover ${s.name}`}
                  onClick={() => onChange(skills.filter((x) => x !== s))}
                  className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-brand-100"
                >
                  <X aria-hidden className="size-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {full && <p className="text-xs text-muted">Máximo de {MAX_SKILLS}. Você pode editar depois no perfil.</p>}
    </div>
  );
}
