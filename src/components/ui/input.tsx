"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { Textarea as MTextarea, TextInput } from "@mantine/core";
import { cn } from "./cn";

interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
}

const labelClasses = { label: "mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase" };

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & FieldProps;

/** Campo de texto (Mantine TextInput) com rótulo, dica e erro já ligados por aria. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, icon, className, ...props },
  ref,
) {
  return (
    <TextInput
      ref={ref}
      label={label}
      description={hint}
      error={error}
      leftSection={icon}
      inputWrapperOrder={["label", "input", "description", "error"]}
      classNames={{ ...labelClasses, input: cn("h-13 border-transparent bg-brand-50 text-[15px] focus:bg-card", className) }}
      {...props}
    />
  );
});

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, rows = 3, ...props },
  ref,
) {
  return (
    <MTextarea
      ref={ref}
      label={label}
      description={hint}
      error={error}
      rows={rows}
      inputWrapperOrder={["label", "input", "description", "error"]}
      classNames={{ ...labelClasses, input: cn("border-transparent bg-brand-50 text-[15px] focus:bg-card", className) }}
      {...props}
    />
  );
});
