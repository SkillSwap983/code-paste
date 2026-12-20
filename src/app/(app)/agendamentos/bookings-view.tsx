"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookingsScreen, type MyBookingVM } from "@/components/screens/bookings-screen";
import { cancelBooking, confirmBooking, reportNoShow, submitReview } from "@/lib/actions/bookings";
import type { ActionResult } from "@/lib/result";

export function BookingsView({ bookings }: { bookings: MyBookingVM[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();

  function run(id: string, action: () => Promise<ActionResult<unknown>>) {
    setError(undefined);
    setPendingId(id);
    startTransition(async () => {
      const result = await action();
      setPendingId(null);
      if (!result.ok) setError(result.error);
      router.refresh();
    });
  }

  return (
    <BookingsScreen
      bookings={bookings}
      pendingId={pendingId}
      error={error}
      onCancel={(id) => run(id, () => cancelBooking(id))}
      onConfirm={(id) => run(id, () => confirmBooking(id))}
      onNoShow={(id) => run(id, () => reportNoShow(id))}
      onReview={(id, rating, comment) => run(id, () => submitReview({ bookingId: id, rating, comment }))}
    />
  );
}
