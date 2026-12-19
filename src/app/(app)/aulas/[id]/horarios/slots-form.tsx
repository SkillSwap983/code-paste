"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SlotsScreen } from "@/components/screens/slots-screen";
import { addSlots, removeSlot } from "@/lib/actions/lessons";

export function SlotsForm({ lessonId, lessonTitle, slots }: { lessonId: string; lessonTitle: string; slots: { id: string; startsAt: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    setError(undefined);
    start(async () => {
      const r = await action();
      if (!r.ok) setError(r.error);
      router.refresh();
    });
  }

  return (
    <SlotsScreen
      lessonTitle={lessonTitle}
      lessonHref="/aulas/minhas"
      slots={slots}
      pending={pending}
      error={error}
      onAdd={(startsAt) => run(() => addSlots({ lessonId, startsAt }))}
      onRemove={(id) => run(() => removeSlot(id))}
    />
  );
}
