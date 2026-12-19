"use client";

import Link from "next/link";
import { Anchor, Title } from "@mantine/core";

export function SectionHeader({ title, actionLabel, href }: { title: string; actionLabel?: string; href?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <Title order={2} className="text-lg text-ink">
        {title}
      </Title>
      {actionLabel && href && (
        <Anchor component={Link} href={href} fw={700} size="sm">
          {actionLabel}
        </Anchor>
      )}
    </div>
  );
}
