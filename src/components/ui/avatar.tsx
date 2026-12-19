"use client";

import { Avatar as MAvatar, Indicator } from "@mantine/core";
import { cn } from "./cn";

const sizes = { sm: 36, md: 48, lg: 64, xl: 96 } as const;

/** Foto do usuário (Mantine Avatar), com iniciais como alternativa e indicador de online. */
export function Avatar({
  name,
  src,
  size = "md",
  online,
  className,
}: {
  name: string;
  src?: string | null;
  size?: keyof typeof sizes;
  online?: boolean;
  className?: string;
}) {
  const avatar = (
    <MAvatar
      src={src ?? undefined}
      alt={name}
      name={name}
      size={sizes[size]}
      radius="xl"
      color="initials"
      variant="light"
      className={cn("font-bold", className)}
    />
  );
  if (online === undefined) return avatar;
  return (
    <Indicator
      position="bottom-end"
      offset={size === "sm" ? 4 : 6}
      size={12}
      withBorder
      color={online ? "#34c79a" : "#a9a6ba"}
      label={<span className="sr-only">{online ? "Online" : "Offline"}</span>}
      className="shrink-0"
    >
      {avatar}
    </Indicator>
  );
}
