"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LessonFormScreen, type LessonFormScreenProps } from "@/components/screens/lesson-form-screen";
import { createLesson } from "@/lib/actions/lessons";

export function NewLessonForm({ categories, allowedLevels }: Pick<LessonFormScreenProps, "categories" | "allowedLevels">) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>();

  return (
    <LessonFormScreen
      categories={categories}
      allowedLevels={allowedLevels}
      pending={pending}
      error={error}
      fieldErrors={fieldErrors}
      onSubmit={(values) => {
        setError(undefined);
        setFieldErrors(undefined);
        start(async () => {
          const r = await createLesson(values);
          if (r.ok) router.push(`/aulas/${r.data.id}/horarios`);
          else {
            setError(r.error);
            setFieldErrors(r.fieldErrors);
          }
        });
      }}
    />
  );
}
