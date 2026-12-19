"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ActionIcon } from "@mantine/core";
import { ArrowLeft } from "lucide-react";
import { cn } from "./cn";

/** Cabeçalho de telas internas com botão voltar. */
export function TopBar({
  title,
  subtitle,
  right,
  backHref,
  transparent,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  backHref?: string;
  transparent?: boolean;
}) {
  const router = useRouter();
  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex items-center gap-3 px-4 py-3",
        transparent ? "bg-transparent" : "border-b border-line bg-card/90 backdrop-blur",
      )}
    >
      <ActionIcon
        aria-label="Voltar"
        size={44}
        variant={transparent ? "filled" : "subtle"}
        color={transparent ? "rgba(0,0,0,0.35)" : "dark"}
        onClick={() => (backHref ? router.push(backHref) : router.back())}
        className={transparent ? "backdrop-blur" : undefined}
      >
        <ArrowLeft className="size-5" aria-hidden />
      </ActionIcon>
      {title ? (
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-extrabold">{title}</h1>
          {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
        </div>
      ) : (
        <div className="flex-1" />
      )}
      {right}
    </header>
  );
}
