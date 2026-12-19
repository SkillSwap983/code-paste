import Link from "next/link";
import { Clock } from "lucide-react";
import { LevelBadge, PointsBadge, Rating } from "@/components/ui";
import type { ClassVM } from "@/components/screens/types";
import { ClassCover } from "./class-cover";

/** Card vertical para carrosséis (Home: "Recomendado para você"). */
export function ClassCard({ cls, href }: { cls: ClassVM; href: string }) {
  return (
    <Link
      href={href}
      className="group block w-56 shrink-0 overflow-hidden rounded-3xl md:w-auto bg-card shadow-card transition hover:-translate-y-0.5"
    >
      <div className="relative h-28 md:h-36">
        <ClassCover category={cls.category} src={cls.coverUrl} className="size-full" emojiClassName="text-5xl" />
        <LevelBadge level={cls.level} className="absolute top-2.5 left-2.5" />
        <PointsBadge points={cls.points} className="absolute right-2.5 bottom-2.5" />
      </div>
      <div className="p-3.5">
        <h3 className="line-clamp-2 text-sm leading-snug font-extrabold text-ink">{cls.title}</h3>
        <p className="mt-0.5 text-xs text-muted">{cls.instructor.name}</p>
        <Rating value={cls.rating} className="mt-2" />
      </div>
    </Link>
  );
}

/** Linha horizontal para listas (Busca, perfil do instrutor). */
export function ClassRow({ cls, href }: { cls: ClassVM; href: string }) {
  return (
    <Link href={href} className="flex gap-3 rounded-3xl bg-card p-3 shadow-card transition hover:shadow-cta/20">
      <ClassCover category={cls.category} src={cls.coverUrl} className="size-20 shrink-0 rounded-2xl" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap gap-1.5">
          <LevelBadge level={cls.level} />
          <PointsBadge points={cls.points} />
        </div>
        <h3 className="mt-1 truncate font-extrabold text-ink">{cls.title}</h3>
        <p className="flex items-center gap-1 text-xs text-muted">
          {cls.instructor.name}
          <span aria-hidden>•</span>
          <Clock aria-hidden className="size-3" />
          {cls.durationMin} min
        </p>
        <Rating value={cls.rating} className="mt-1" />
      </div>
    </Link>
  );
}
