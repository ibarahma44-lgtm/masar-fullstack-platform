"use client";

import { useActionState } from "react";
import { createOpportunity } from "@/actions/opportunities";
import { createWork } from "@/actions/works";
import { Checkbox, Field, FormMessage, Select, SubmitButton, TextArea } from "@/components/form";
import { DISCIPLINES, OPPORTUNITY_TYPES } from "@/lib/constants";

export function WorkForm() {
  const [state, action] = useActionState(createWork, undefined);
  const v = state?.values ?? {};
  const e = state?.errors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage message={state?.message} />
      <Field name="title" label="Title" defaultValue={v.title} errors={e.title} maxLength={100} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="category" label="Category" placeholder="e.g. Poster, Short film, Book" defaultValue={v.category} errors={e.category} />
        <Field name="year" label="Year" type="number" defaultValue={v.year ?? String(new Date().getFullYear())} errors={e.year} />
      </div>
      <TextArea name="description" label="Description" defaultValue={v.description} errors={e.description} maxLength={800} />
      <Field name="link" label="Link (optional)" type="url" placeholder="https://" hint="Behance, Vimeo, a shop page…" defaultValue={v.link} errors={e.link} />
      <SubmitButton pendingText="Publishing…">Publish work</SubmitButton>
    </form>
  );
}

export function OpportunityForm() {
  const [state, action] = useActionState(createOpportunity, undefined);
  const v = state?.values ?? {};
  const e = state?.errors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage message={state?.message} />
      <Field name="title" label="Title" placeholder="e.g. Junior UI/UX Designer" defaultValue={v.title} errors={e.title} maxLength={120} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          name="type"
          label="Type"
          options={Object.entries(OPPORTUNITY_TYPES).map(([value, label]) => ({ value, label }))}
          placeholder="Choose…"
          defaultValue={v.type}
          errors={e.type}
        />
        <Select name="discipline" label="Discipline" options={DISCIPLINES} placeholder="Choose…" defaultValue={v.discipline} errors={e.discipline} />
      </div>
      <TextArea name="description" label="Description" rows={7} defaultValue={v.description} errors={e.description} maxLength={3000} />
      <TextArea name="requirements" label="Requirements (optional)" hint="One per line." rows={4} defaultValue={v.requirements} errors={e.requirements} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Field name="city" label="City" defaultValue={v.city} errors={e.city} />
        <Field name="compensation" label="Compensation" placeholder="e.g. €800 / month" defaultValue={v.compensation} errors={e.compensation} />
        <Field name="deadline" label="Deadline (optional)" type="date" defaultValue={v.deadline} errors={e.deadline} />
      </div>
      <Checkbox name="remote" label="Remote work is possible" defaultChecked={v.remote === "on"} />
      <SubmitButton pendingText="Publishing…">Publish opportunity</SubmitButton>
    </form>
  );
}
