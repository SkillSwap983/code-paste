"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ProfileEditScreen, type EditableSkill, type ProfileEditValues } from "@/components/screens/profile-edit-screen";
import { addSkill, removeSkill, updateProfile } from "@/lib/actions/profile";

export function ProfileEditForm({ initial, skills }: { initial: ProfileEditValues; skills: EditableSkill[] }) {
  const router = useRouter();
  const [saving, startSave] = useTransition();
  const [skillPending, startSkill] = useTransition();
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>();
  const [saved, setSaved] = useState(false);

  return (
    <ProfileEditScreen
      initial={initial}
      skills={skills}
      saving={saving}
      skillPending={skillPending}
      error={error}
      fieldErrors={fieldErrors}
      saved={saved}
      onSave={(values) => {
        setError(undefined);
        setFieldErrors(undefined);
        setSaved(false);
        startSave(async () => {
          const r = await updateProfile(values);
          if (r.ok) {
            setSaved(true);
            router.refresh();
          } else {
            setError(r.error);
            setFieldErrors(r.fieldErrors);
          }
        });
      }}
      onAddSkill={(kind, name) =>
        startSkill(async () => {
          const r = await addSkill({ kind, name });
          if (!r.ok) setError(r.error);
          router.refresh();
        })
      }
      onRemoveSkill={(id) =>
        startSkill(async () => {
          const r = await removeSkill(id);
          if (!r.ok) setError(r.error);
          router.refresh();
        })
      }
    />
  );
}
