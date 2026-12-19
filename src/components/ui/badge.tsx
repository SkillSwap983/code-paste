"use client";

import type { HTMLAttributes } from "react";
import { Badge as MBadge } from "@mantine/core";
import { Star } from "lucide-react";
import { cn } from "./cn";
import type { AccountLevel, LessonLevel } from "@/types/database";

type Tone = "brand" | "success" | "points" | "basic" | "mid" | "adv" | "neutral" | "glass";

const tones: Record<Tone, string> = {
  brand: "bg-brand-100 text-brand-700",
  success: "bg-success-soft text-success",
  points: "bg-points-soft text-points",
  basic: "bg-level-basic-soft text-level-basic",
  mid: "bg-level-mid-soft text-level-mid",
  adv: "bg-level-adv-soft text-level-adv",
  neutral: "bg-card text-muted border border-line",
  glass: "bg-white/15 text-white backdrop-blur",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

/**
 * Etiqueta (Mantine Badge). As cores vêm dos tokens em globals.css,
 * escolhidos para passar no contraste WCAG AA.
 */
export function Badge({ tone = "brand", className, children, ...props }: BadgeProps) {
  return (
    <MBadge
      component="span"
      size="md"
      className={cn("h-auto px-2.5 py-0.5 text-xs font-bold", tones[tone], className)}
      {...props}
    >
      <span className="inline-flex items-center gap-1">{children}</span>
    </MBadge>
  );
}

export type ClassLevel = LessonLevel;

export const LEVEL_INFO: Record<ClassLevel, { label: string; tone: Tone; points: number }> = {
  basica: { label: "Básica", tone: "basic", points: 15 },
  intermediaria: { label: "Intermediária", tone: "mid", points: 30 },
  avancada: { label: "Avançada", tone: "adv", points: 50 },
};

/** Nível da aula (Básica 15 / Intermediária 30 / Avançada 50 pts). */
export function LevelBadge({ level, className }: { level: ClassLevel; className?: string }) {
  const info = LEVEL_INFO[level];
  return (
    <Badge tone={info.tone} className={className}>
      {info.label}
    </Badge>
  );
}

/** Quantidade de pontos com estrela. `sign` mostra +/− para ganhos e gastos. */
export function PointsBadge({
  points,
  sign,
  className,
}: {
  points: number;
  sign?: "+" | "-";
  className?: string;
}) {
  return (
    <Badge tone="points" className={className}>
      <Star aria-hidden className="size-3 fill-points-star text-points-star" />
      <span>
        {sign}
        {points} pts
      </span>
    </Badge>
  );
}

/** Nível da conta (espelha profiles.account_level). */
export const ACCOUNT_LEVEL_INFO: Record<AccountLevel, { label: string; emoji: string }> = {
  basico: { label: "Básico", emoji: "🌱" },
  intermediario: { label: "Intermediário", emoji: "🚀" },
  avancado: { label: "Avançado", emoji: "🏆" },
};

/** Nível da conta do usuário. */
export function AccountLevelBadge({ level, className }: { level: AccountLevel; className?: string }) {
  const info = ACCOUNT_LEVEL_INFO[level];
  return (
    <Badge tone="brand" className={className}>
      <span aria-hidden>{info.emoji}</span>
      {info.label}
    </Badge>
  );
}
