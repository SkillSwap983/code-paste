"use client";

import { Chip, ChipGroup as MChipGroup } from "@mantine/core";
import { cn } from "./cn";

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Filtros em pílula com rolagem horizontal (ex.: categorias, níveis).
 * Mantine Chip em modo rádio: um valor por vez, acessível por teclado.
 */
export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0", className)}
    >
      <MChipGroup multiple={false} value={value} onChange={(v) => onChange(v as T)}>
        {options.map((opt) => (
          <Chip
            key={opt.value}
            value={opt.value}
            icon={<span />}
            classNames={{
              root: "shrink-0",
              label:
                "h-10 border border-line bg-card px-4 text-sm font-semibold text-muted data-[checked]:border-transparent data-[checked]:bg-brand-500 data-[checked]:text-white data-[checked]:shadow-cta",
              iconWrapper: "hidden",
            }}
          >
            {opt.label}
          </Chip>
        ))}
      </MChipGroup>
    </div>
  );
}
