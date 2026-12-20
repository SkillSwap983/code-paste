import { ClassRow } from "@/components/cards/class-card";
import { AccountLevelBadge, Avatar, Card, Rating, TopBar } from "@/components/ui";
import type { AccountLevel } from "@/types/database";
import { AppShell } from "./app-shell";
import type { ClassVM } from "./types";

export interface PublicProfileVM {
  id: string;
  name: string;
  headline?: string;
  location?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  level: AccountLevel;
  rating: number;
  reviewsCount: number;
  hoursTaught: number;
  learners: number;
  teaches: string[];
  learns: string[];
}

/** Perfil de outra pessoa: quem é, o que ensina e as aulas que oferece. */
export function PublicProfileScreen({ profile: p, classes }: { profile: PublicProfileVM; classes: ClassVM[] }) {
  return (
    <AppShell className="pb-28">
      <TopBar title={p.name} backHref="/buscar" />
      <section className="mt-4 flex flex-col items-center px-5 text-center">
        <Avatar name={p.name} src={p.avatarUrl} size="xl" />
        <h1 className="mt-3 text-xl font-extrabold">{p.name}</h1>
        {(p.headline || p.location) && <p className="text-sm text-muted">{[p.headline, p.location].filter(Boolean).join(" • ")}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <AccountLevelBadge level={p.level} />
          {p.reviewsCount > 0 && <Rating value={p.rating} count={p.reviewsCount} />}
        </div>
      </section>

      <section aria-label="Números" className="mt-5 grid grid-cols-2 gap-3 px-5 md:mx-auto md:max-w-md md:px-0">
        <Card className="flex flex-col items-center py-3">
          <span className="text-2xl font-extrabold text-brand-600">{p.hoursTaught} h</span>
          <span className="text-[11px] text-muted">ensinadas</span>
        </Card>
        <Card className="flex flex-col items-center py-3">
          <span className="text-2xl font-extrabold text-success">{p.learners}</span>
          <span className="text-[11px] text-muted">aprendizes</span>
        </Card>
      </section>

      <main className="space-y-6 px-5 pt-6 md:px-0">
        {p.bio && (
          <section>
            <h2 className="mb-2 font-extrabold">Sobre</h2>
            <p className="text-sm whitespace-pre-line text-muted">{p.bio}</p>
          </section>
        )}
        {(p.teaches.length > 0 || p.learns.length > 0) && (
          <section className="space-y-3">
            {p.teaches.length > 0 && <SkillList title="Ensina" items={p.teaches} />}
            {p.learns.length > 0 && <SkillList title="Quer aprender" items={p.learns} />}
          </section>
        )}
        <section>
          <h2 className="mb-3 font-extrabold">Aulas ({classes.length})</h2>
          {classes.length === 0 ? (
            <p className="text-sm text-muted">Nenhuma aula publicada ainda.</p>
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              {classes.map((c) => (
                <li key={c.id}>
                  <ClassRow cls={c} href={`/aulas/${c.id}`} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </AppShell>
  );
}

function SkillList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((s) => (
          <li key={s} className="rounded-full bg-card px-3 py-1.5 text-sm font-bold shadow-card">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
