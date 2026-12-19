"use client";

import { useActionState, useState } from "react";
import { login, signup } from "@/actions/auth";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "TALENT", title: "Creative talent", text: "Show your work and apply to opportunities." },
  { value: "ORGANIZATION", title: "Organization", text: "Post opportunities and find talent." },
] as const;

export function SignupForm({ defaultRole }: { defaultRole?: string }) {
  const [state, action] = useActionState(signup, undefined);
  const [role, setRole] = useState(state?.values?.role ?? defaultRole ?? "TALENT");

  return (
    <form action={action} className="space-y-5" noValidate>
      <fieldset>
        <legend className="label">I am joining as</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={cn(
                "cursor-pointer rounded-2xl border-2 p-4 transition has-focus-visible:ring-2 has-focus-visible:ring-ink-500",
                role === r.value ? "border-ink-600 bg-ink-50" : "border-stone-200 bg-white hover:border-stone-300",
              )}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <span className="block font-semibold text-ink-900">{r.title}</span>
              <span className="mt-1 block text-sm text-stone-600">{r.text}</span>
            </label>
          ))}
        </div>
        <FieldError name="role" errors={state?.errors?.role} />
      </fieldset>

      <Field
        name="name"
        label={role === "ORGANIZATION" ? "Organization name" : "Full name"}
        autoComplete={role === "ORGANIZATION" ? "organization" : "name"}
        defaultValue={state?.values?.name}
        errors={state?.errors?.name}
        required
      />
      <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={state?.values?.email} errors={state?.errors?.email} required />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        errors={state?.errors?.password}
        required
      />
      <SubmitButton pendingText="Creating account…" className="w-full">Create account</SubmitButton>
    </form>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <FormMessage message={state?.message} />
      <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={state?.values?.email} errors={state?.errors?.email} required />
      <Field name="password" label="Password" type="password" autoComplete="current-password" errors={state?.errors?.password} required />
      <SubmitButton pendingText="Logging in…" className="w-full">Log in</SubmitButton>
    </form>
  );
}
