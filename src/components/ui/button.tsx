"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Button as MButton } from "@mantine/core";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
}

const variantProps: Record<Variant, { variant: string; color?: string; className?: string }> = {
  primary: { variant: "gradient", className: "shadow-cta" },
  secondary: { variant: "light" },
  ghost: { variant: "subtle" },
  outline: { variant: "default" },
  danger: { variant: "filled", color: "red.8" },
};

const sizeMap: Record<Size, { size: string; h: number }> = {
  sm: { size: "sm", h: 36 },
  md: { size: "md", h: 44 },
  lg: { size: "lg", h: 56 },
};

/** Botão padrão (Mantine). Altura mínima de 44px em md/lg para toque confortável. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", fullWidth, loading, className, type = "button", children, ...props },
  ref,
) {
  const v = variantProps[variant];
  const s = sizeMap[size];
  return (
    <MButton
      ref={ref}
      type={type}
      variant={v.variant}
      color={v.color}
      size={s.size}
      h={s.h}
      radius={size === "sm" ? "xl" : "lg"}
      fullWidth={fullWidth}
      loading={loading}
      className={cn(v.className, className)}
      {...props}
    >
      <span className="inline-flex items-center gap-2">{children}</span>
    </MButton>
  );
});
