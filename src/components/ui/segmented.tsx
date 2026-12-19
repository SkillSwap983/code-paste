"use client";

import { SegmentedControl } from "@mantine/core";
import { cn } from "./cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

/** Abas segmentadas (ex.: Aulas/Instrutores, Ensina/Aprende/Histórico). Mantine SegmentedControl. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <SegmentedControl
      aria-label={label}
      data={options}
      value={value}
      onChange={(v) => onChange(v as T)}
      className={cn("bg-brand-100 p-1", className)}
      classNames={{
        label: "h-10 flex items-center justify-center text-sm font-bold text-muted data-[active]:text-white",
        indicator: "shadow-cta",
      }}
    />
  );
}
