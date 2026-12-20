"use client";

import { useMemo, useState, useTransition } from "react";
import { BookingScreen, type BookingRequest } from "@/components/screens/booking-screen";
import type { ClassVM } from "@/components/screens/types";
import { bookSlot } from "@/lib/actions/bookings";

const pad = (n: number) => String(n).padStart(2, "0");
/** Data e hora no fuso de quem está usando (o banco guarda em UTC). */
const localKey = (d: Date) => ({ date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` });

export function BookingForm({ cls, slots }: { cls: ClassVM; slots: { id: string; startsAt: string }[] }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const [confirmed, setConfirmed] = useState(false);

  // dia → horários (e o id do horário para mandar ao banco)
  const byDay = useMemo(() => {
    const map = new Map<string, { time: string; id: string }[]>();
    for (const s of slots) {
      const { date, time } = localKey(new Date(s.startsAt));
      map.set(date, [...(map.get(date) ?? []), { time, id: s.id }]);
    }
    return map;
  }, [slots]);

  function confirm(req: BookingRequest) {
    const slot = byDay.get(req.date)?.find((s) => s.time === req.time);
    if (!slot) {
      setError("Esse horário não está mais disponível. Escolha outro.");
      return;
    }
    setError(undefined);
    startTransition(async () => {
      const result = await bookSlot({
        slotId: slot.id,
        format: req.format === "video" ? "videochamada" : "chat",
        questions: req.notes,
      });
      if (result.ok) setConfirmed(true);
      else setError(result.error);
    });
  }

  return (
    <BookingScreen
      cls={cls}
      slotsFor={(date) => (byDay.get(date) ?? []).map((s) => ({ time: s.time, available: true }))}
      onConfirm={confirm}
      loading={pending}
      error={error}
      confirmed={confirmed}
    />
  );
}
