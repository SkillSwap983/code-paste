import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/**
 * Coluna central mobile-first. No celular ocupa a tela toda; em telas maiores
 * fica centralizada (máx. 480px), mantendo a leitura do protótipo.
 * O espaço da BottomNav é reservado pelo layout do grupo (app).
 */
export function AppShell({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto min-h-dvh w-full max-w-[480px] overflow-x-clip bg-surface", className)}>{children}</div>;
}
