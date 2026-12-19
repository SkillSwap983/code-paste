"use client";

import { Skeleton as MSkeleton } from "@mantine/core";

/** Bloco de carregamento (Mantine Skeleton). */
export function Skeleton({ className }: { className?: string }) {
  return <MSkeleton radius="lg" className={className} />;
}
