"use client";

import { Rating as MRating } from "@mantine/core";
import { cn } from "./cn";

/** Nota de 0 a 5 (Mantine Rating, só leitura). Lida como texto por leitores de tela. */
export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  const label = value.toFixed(1).replace(".", ",");
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", className)}>
      <span className="sr-only">
        Nota {label} de 5{count !== undefined ? `, ${count} avaliações` : ""}
      </span>
      <span aria-hidden className="inline-flex">
        <MRating value={value} fractions={2} readOnly size="xs" color="#f5a524" />
      </span>
      <span aria-hidden className="font-bold text-ink">
        {label}
      </span>
      {count !== undefined && (
        <span aria-hidden className="text-muted">
          ({count})
        </span>
      )}
    </span>
  );
}
