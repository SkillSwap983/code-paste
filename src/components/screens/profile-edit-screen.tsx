"use client";

import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { Button, Input, Segmented, Textarea, TopBar } from "@/components/ui";
import type { SkillKind } from "@/types/database";
import { AppShell } from "./app-shell";

export interface ProfileEditValues {
  fullName: string;
  course: string;
  institution: string;
  city: string;
  bio: string;
}

export interface EditableSkill {
  id: string;
  kind: SkillKind;
  name: string;
}

export interface ProfileEditScreenProps {
  initial: ProfileEditValues;
  skills: EditableSkill[];
  onSave?: (values: ProfileEditValues) => void;
  onAddSkill?: (kind: SkillKind, name: string) => void;
  onRemoveSkill?: (id: string) => void;
  saving?: boolean;
  /** Habilidade sendo adicionada/removida. */
  skillPending?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  saved?: boolean;
}

/** Editar dados do perfil e habilidades (ensina / aprende). */
export function ProfileEditScreen({
  initial,
  skills,
  onSave,
  onAddSkill,
  onRemoveSkill,
  saving,
  skillPending,
  error,
  fieldErrors = {},
  saved,
}: ProfileEditScreenProps) {
  const [values, setValues] = useState(initial);
  const [kind, setKind] = useState<SkillKind>("ensina");
  const [skillName, setSkillName] = useState("");
  const set = (key: keyof ProfileEditValues, v: string) => setValues((x) => ({ ...x, [key]: v }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave?.(values);
  }

  function addSkill() {
    const name = skillName.trim();
    if (name.length < 2) return;
    onAddSkill?.(kind, name);
    setSkillName("");
  }

  const list = skills.filter((s) => s.kind === kind);

  return (
    <AppShell className="pb-10">
      <TopBar title="Editar perfil" backHref="/perfil" />
      <main className="space-y-8 px-5 pt-4 md:max-w-2xl md:px-0">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label="Nome" required autoComplete="name" value={values.fullName} onChange={(e) => set("fullName", e.target.value)} error={fieldErrors.fullName} maxLength={80} />
          <Input label="Curso" value={values.course} onChange={(e) => set("course", e.target.value)} error={fieldErrors.course} maxLength={80} />
          <Input label="Faculdade" value={values.institution} onChange={(e) => set("institution", e.target.value)} error={fieldErrors.institution} maxLength={120} />
          <Input label="Cidade" autoComplete="address-level2" value={values.city} onChange={(e) => set("city", e.target.value)} error={fieldErrors.city} maxLength={80} />
          <Textarea label="Sobre você" value={values.bio} onChange={(e) => set("bio", e.target.value)} error={fieldErrors.bio} maxLength={500} rows={4} />
          {error && (
            <p role="alert" className="rounded-2xl bg-danger/10 p-3 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          {saved && !error && (
            <p role="status" className="rounded-2xl bg-success-soft p-3 text-sm font-semibold text-success">
              Perfil salvo.
            </p>
          )}
          <Button type="submit" fullWidth size="lg" loading={saving}>
            Salvar
          </Button>
        </form>

        <section aria-labelledby="skills-title" className="space-y-4">
          <h2 id="skills-title" className="text-lg font-extrabold">
            Habilidades
          </h2>
          <Segmented
            label="Tipo de habilidade"
            value={kind}
            onChange={setKind}
            options={[
              { value: "ensina", label: "Ensino" },
              { value: "aprende", label: "Quero aprender" },
            ]}
          />
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Input
                label="Nova habilidade"
                placeholder="Ex.: Violão"
                value={skillName}
                maxLength={60}
                onChange={(e) => setSkillName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />
            </div>
            <Button variant="secondary" onClick={addSkill} loading={skillPending} aria-label="Adicionar habilidade" className="mb-px">
              <Plus aria-hidden className="size-5" />
            </Button>
          </div>
          {list.length === 0 ? (
            <p className="text-sm text-muted">Nenhuma ainda.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {list.map((s) => (
                <li key={s.id}>
                  <span className="flex h-10 items-center gap-2 rounded-full bg-card pr-1 pl-4 text-sm font-bold shadow-card">
                    {s.name}
                    <button
                      type="button"
                      aria-label={`Remover ${s.name}`}
                      disabled={skillPending}
                      onClick={() => onRemoveSkill?.(s.id)}
                      className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-brand-100 disabled:opacity-40"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </AppShell>
  );
}
