"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { ChipGroup, EmptyState, Input, Segmented } from "@/components/ui";
import type { ClassLevel } from "@/components/ui/levels";
import { ClassRow, InstructorRow } from "@/components/cards";
import { AppShell } from "./app-shell";
import type { CategoryVM, ClassVM, InstructorVM } from "./types";

export interface SearchScreenProps {
  classes: ClassVM[];
  instructors: InstructorVM[];
  categories: CategoryVM[];
  initialQuery?: string;
  initialCategory?: string;
}

type Tab = "aulas" | "instrutores";
type LevelFilter = "todos" | ClassLevel;

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Busca com filtro local. Para catálogos grandes, a frente de dados pode
 * filtrar no servidor e passar `classes` já filtradas.
 */
export function SearchScreen({
  classes,
  instructors,
  categories,
  initialQuery = "",
  initialCategory = "todas",
}: SearchScreenProps) {
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<Tab>("aulas");
  const [level, setLevel] = useState<LevelFilter>("todos");
  const [category, setCategory] = useState(initialCategory);

  const q = normalize(query.trim());
  const catName = categories.find((c) => c.slug === category)?.name;

  const filteredClasses = useMemo(
    () =>
      classes.filter(
        (c) =>
          (level === "todos" || c.level === level) &&
          (!catName || c.category === catName) &&
          (!q ||
            normalize(`${c.title} ${c.instructor.name} ${c.category}`).includes(
              q,
            )),
      ),
    [classes, level, catName, q],
  );
  const filteredInstructors = useMemo(
    () =>
      instructors.filter(
        (i) => !q || normalize(`${i.name} ${i.headline}`).includes(q),
      ),
    [instructors, q],
  );
  const count =
    tab === "aulas" ? filteredClasses.length : filteredInstructors.length;

  return (
    <AppShell>
      <div className="space-y-4 px-5 pt-10 md:px-0">
        <h1 className="text-2xl font-extrabold md:text-3xl">
          Buscar habilidades
        </h1>
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="md:max-w-2xl"
        >
          <Input
            type="search"
            aria-label="Buscar habilidades ou instrutores"
            placeholder="Buscar habilidades, instrutores..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            icon={<Search className="size-4" />}
            className="bg-card shadow-card"
          />
        </form>
        <Segmented
          className="md:max-w-sm"
          label="Tipo de resultado"
          value={tab}
          onChange={setTab}
          options={[
            { value: "aulas", label: "Aulas" },
            { value: "instrutores", label: "Instrutores" },
          ]}
        />
        {tab === "aulas" && (
          <>
            <ChipGroup
              label="Categoria"
              value={category}
              onChange={setCategory}
              options={[
                { value: "todas", label: "Todas" },
                ...categories.map((c) => ({
                  value: c.slug,
                  label: `${c.emoji} ${c.name}`,
                })),
              ]}
            />
            <ChipGroup<LevelFilter>
              label="Nível"
              value={level}
              onChange={setLevel}
              options={[
                { value: "todos", label: "Todos os níveis" },
                { value: "basica", label: "Básica · 15 pts" },
                { value: "intermediaria", label: "Intermediária · 30 pts" },
                { value: "avancada", label: "Avançada · 50 pts" },
              ]}
            />
          </>
        )}
      </div>

      <section aria-live="polite" className="px-5 pt-4 pb-4 md:px-0 md:pt-6">
        <p className="sr-only">{count} resultados</p>
        {count === 0 ? (
          <EmptyState
            icon={<SearchX className="size-7" />}
            title="Nada encontrado"
            text="Tente outra palavra ou remova os filtros. Que tal ensinar essa habilidade e ganhar pontos?"
          />
        ) : tab === "aulas" ? (
          <ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
            {filteredClasses.map((c) => (
              <li key={c.id}>
                <ClassRow cls={c} href={`/aulas/${c.id}`} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
            {filteredInstructors.map((i) => (
              <li key={i.id}>
                <InstructorRow instructor={i} href={`/perfil/${i.id}`} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
