"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

type FieldProps = {
  name: string;
  label: string;
  errors?: string[];
  hint?: string;
  className?: string;
  children?: React.ReactNode;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">;

/** Labelled input with hint and error text wired up through aria-describedby. */
export function Field({ name, label, errors, hint, className, children, ...input }: FieldProps) {
  const describedBy = [hint && `${name}-hint`, errors?.length && `${name}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
      </label>
      {children ?? (
        <input id={name} name={name} className="input" aria-invalid={!!errors?.length} aria-describedby={describedBy} {...input} />
      )}
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-xs text-stone-500">
          {hint}
        </p>
      )}
      <FieldError name={name} errors={errors} />
    </div>
  );
}

export function FieldError({ name, errors }: { name: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p id={`${name}-error`} className="mt-1 text-xs text-red-600" role="alert">
      {errors[0]}
    </p>
  );
}

export function TextArea({
  name, label, errors, hint, className, ...rest
}: { name: string; label: string; errors?: string[]; hint?: string; className?: string } & Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "name"
>) {
  return (
    <Field name={name} label={label} errors={errors} hint={hint} className={className}>
      <textarea
        id={name}
        name={name}
        rows={5}
        className="input resize-y"
        aria-invalid={!!errors?.length}
        aria-describedby={errors?.length ? `${name}-error` : hint ? `${name}-hint` : undefined}
        {...rest}
      />
    </Field>
  );
}

export function Select({
  name, label, errors, options, className, placeholder, ...rest
}: {
  name: string;
  label: string;
  errors?: string[];
  options: readonly (string | { value: string; label: string })[];
  className?: string;
  placeholder?: string;
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name">) {
  return (
    <Field name={name} label={label} errors={errors} className={className}>
      <select
        id={name}
        name={name}
        className="input"
        aria-invalid={!!errors?.length}
        aria-describedby={errors?.length ? `${name}-error` : undefined}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const { value, label } = typeof o === "string" ? { value: o, label: o } : o;
          return (
            <option key={value} value={value}>
              {label}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

export function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 rounded accent-ink-700" />
      {label}
    </label>
  );
}

export function SubmitButton({ children, pendingText, className }: { children: React.ReactNode; pendingText?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={cn("btn-primary", className)}>
      {pending ? (pendingText ?? "Saving…") : children}
    </button>
  );
}

export function FormMessage({ message, ok }: { message?: string; ok?: boolean }) {
  if (!message) return null;
  return (
    <p
      role={ok ? "status" : "alert"}
      className={cn(
        "rounded-xl px-4 py-3 text-sm",
        ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700",
      )}
    >
      {message}
    </p>
  );
}
