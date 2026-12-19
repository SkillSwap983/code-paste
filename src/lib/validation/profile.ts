import { z } from "zod";

/** Esquemas do perfil. O frontend pode usar os mesmos para validar o formulário. */

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use no máximo ${max} caracteres.`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

export const skillSchema = z.object({
  kind: z.enum(["ensina", "aprende"]),
  name: z.string().trim().min(2, "Mínimo de 2 caracteres.").max(60, "Use no máximo 60 caracteres."),
  categoryId: z.number().int().positive().nullable().optional(),
});
export type SkillInput = z.input<typeof skillSchema>;

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Digite seu nome.").max(80, "Use no máximo 80 caracteres."),
  course: optionalText(80),
  institution: optionalText(120),
  city: optionalText(80),
  bio: optionalText(500),
});
export type ProfileInput = z.input<typeof profileSchema>;

const skillList = z
  .array(skillSchema.omit({ kind: true }))
  .max(10, "Escolha no máximo 10.")
  .default([]);

export const onboardingSchema = profileSchema
  .extend({ teaches: skillList, learns: skillList })
  .refine((v) => v.teaches.length + v.learns.length > 0, {
    message: "Adicione pelo menos uma habilidade que você ensina ou quer aprender.",
    path: ["learns"],
  });
export type OnboardingInput = z.input<typeof onboardingSchema>;
