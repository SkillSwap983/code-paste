"use client";

import type { HTMLAttributes } from "react";
import { Paper } from "@mantine/core";
import { cn } from "./cn";

/** Superfície branca arredondada usada em listas e blocos de conteúdo. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <Paper radius="lg" className={cn("shadow-card", className)} {...props} />;
}
