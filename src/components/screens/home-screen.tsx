import Link from "next/link";
import { CalendarCheck, CalendarDays } from "lucide-react";
import { Badge, Card, PointsBadge, SectionHeader } from "@/components/ui";
import { ClassCard, InstructorRow, PointsCard } from "@/components/cards";
import { AppShell } from "./app-shell";
import type {
  BookingVM,
  CategoryVM,
  ClassVM,
  CurrentUserVM,
  InstructorVM,
} from "./types";

export interface HomeScreenProps {
  user: CurrentUserVM;
  categories: CategoryVM[];
  recommended: ClassVM[];
  instructors: InstructorVM[];
  nextBooking?: BookingVM | null;
}

function NextBookingCard({ booking }: { booking: BookingVM }) {
  const d = new Date(booking.startsAt);
  const month = d
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "")
    .toUpperCase();
  const time = d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <Card className="flex items-center gap-3 p-3">
      <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-500 text-white">
        <span className="text-[10px] font-bold">{month}</span>
        <span className="text-xl leading-none font-extrabold">
          {d.getDate()}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-extrabold">{booking.classTitle}</p>
        <p className="truncate text-xs text-muted">
          {booking.instructorName} • {time} • {booking.durationMin} min
        </p>
        <div className="mt-1 flex gap-1.5">
          {booking.status === "confirmada" && (
            <Badge tone="success">
              <CalendarCheck aria-hidden className="size-3" /> Confirmada
            </Badge>
          )}
          <PointsBadge points={booking.points} />
        </div>
      </div>
    </Card>
  );
}

export function HomeScreen({
  user,
  categories,
  recommended,
  instructors,
  nextBooking,
}: HomeScreenProps) {
  const firstName = user.name.split(" ")[0];
  return (
    <AppShell>
      <header className="bg-hero px-5 pt-10 pb-12 text-white md:mt-8 lg:grid lg:grid-cols-[1fr_minmax(0,420px)] lg:items-center lg:gap-8 md:rounded-3xl md:p-8">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="text-sm text-white/85">Olá de volta,</p>
            <h1 className="text-2xl font-extrabold md:text-4xl">
              {firstName} <span aria-hidden>👋</span>
            </h1>
          </div>
          <Link
            href="/agendamentos"
            aria-label="Meus agendamentos"
            className="flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 md:hidden"
          >
            <CalendarDays aria-hidden className="size-5" />
          </Link>
          <p className="mt-3 hidden max-w-sm text-white/85 lg:block">
            O que você quer aprender hoje? Use seus pontos ou ensine algo para
            ganhar mais.
          </p>
        </div>
        <div className="mt-5 md:mt-6 lg:mt-0">
          <PointsCard user={user} />
        </div>
      </header>

      <main className="rounded-t-sheet relative -mt-6 space-y-8 bg-surface px-5 pt-6 pb-4 md:mt-0 md:space-y-10 md:rounded-none md:px-0 md:pt-10">
        {nextBooking && (
          <section aria-labelledby="next-booking">
            <h2 id="next-booking" className="mb-3 text-lg font-extrabold">
              Próxima aula
            </h2>
            <NextBookingCard booking={nextBooking} />
          </section>
        )}

        <section>
          <SectionHeader
            title="Recomendado para você"
            actionLabel="Ver todos"
            href="/buscar"
          />
          {recommended.length > 0 ? (
            <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-3">
              {recommended.map((c) => (
                <li key={c.id} className="snap-start">
                  <ClassCard cls={c} href={`/aulas/${c.id}`} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              Ainda não há aulas recomendadas. Explore as categorias abaixo.
            </p>
          )}
        </section>

        <section>
          <SectionHeader title="Explorar categorias" />
          <ul className="grid grid-cols-4 gap-2.5 md:grid-cols-8 md:gap-3">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/buscar?categoria=${cat.slug}`}
                  className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl bg-card p-1 text-center shadow-card transition hover:-translate-y-0.5"
                >
                  <span aria-hidden className="text-2xl">
                    {cat.emoji}
                  </span>
                  <span className="text-[11px] leading-tight font-bold">
                    {cat.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionHeader title="Instrutores em destaque" />
          <ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
            {instructors.map((i) => (
              <li key={i.id}>
                <InstructorRow instructor={i} href={`/perfil/${i.id}`} />
              </li>
            ))}
          </ul>
        </section>
      </main>
    </AppShell>
  );
}
