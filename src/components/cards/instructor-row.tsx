import Link from "next/link";
import { Star } from "lucide-react";
import { AccountLevelBadge, Avatar } from "@/components/ui";
import type { InstructorVM } from "@/components/screens/types";

export function InstructorRow({ instructor, href }: { instructor: InstructorVM; href: string }) {
  const rating = instructor.rating.toFixed(1).replace(".", ",");
  return (
    <Link href={href} className="flex items-center gap-3 rounded-card bg-card p-3 shadow-card transition hover:-translate-y-0.5">
      <Avatar name={instructor.name} src={instructor.avatarUrl} size="md" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-extrabold text-ink">{instructor.name}</p>
          <AccountLevelBadge level={instructor.level} />
        </div>
        <p className="truncate text-xs text-muted">{instructor.headline}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
          <Star aria-hidden className="size-3.5 fill-points-star text-points-star" />
          <span className="font-bold text-ink">{rating}</span>
          <span>({instructor.reviewsCount})</span>
          <span aria-hidden>•</span>
          <span>{instructor.students} alunos</span>
          <span className="sr-only">, nota {rating} de 5</span>
        </p>
      </div>
    </Link>
  );
}
