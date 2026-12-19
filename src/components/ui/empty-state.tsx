"use client";

import type { ReactNode } from "react";
import { ThemeIcon } from "@mantine/core";

/** Estado vazio amigável (lista sem resultados, sem conversas etc.). */
export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <ThemeIcon aria-hidden size={64} radius="xl" variant="light" className="mb-4 text-3xl">
        {icon}
      </ThemeIcon>
      <p className="font-bold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
