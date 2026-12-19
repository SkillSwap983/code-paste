import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/**
 * Área de conteúdo das telas.
 * Celular: coluna de até 480px. Computador (md+): até 1024px, com 32px de margem lateral.
 * Dentro dele, blocos com margem própria usam `px-5 md:px-0`.
 */
export function AppShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto min-h-dvh w-full max-w-[480px] overflow-x-clip bg-surface md:max-w-5xl md:px-8",
        className,
      )}
    >
      {children}
    </div>
  );
}
