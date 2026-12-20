"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { OnboardingScreen, type OnboardingCategory, type OnboardingValues } from "@/components/screens/onboarding-screen";
import { completeOnboarding } from "@/lib/actions/profile";

export function OnboardingForm({ initialName, categories }: { initialName: string; categories: OnboardingCategory[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>();

  function submit(values: OnboardingValues) {
    setError(undefined);
    setFieldErrors(undefined);
    startTransition(async () => {
      const result = await completeOnboarding(values);
      if (result.ok) {
        router.replace("/inicio");
      } else {
        setError(result.error);
        setFieldErrors(result.fieldErrors);
      }
    });
  }

  return (
    <OnboardingScreen
      initialName={initialName}
      categories={categories}
      onSubmit={submit}
      pending={pending}
      error={error}
      fieldErrors={fieldErrors}
    />
  );
}
