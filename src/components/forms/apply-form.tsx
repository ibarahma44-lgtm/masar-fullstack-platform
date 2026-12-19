"use client";

import { useActionState } from "react";
import { applyToOpportunity } from "@/actions/applications";
import { FormMessage, SubmitButton, TextArea } from "@/components/form";

export function ApplyForm({ opportunityId }: { opportunityId: string }) {
  const [state, action] = useActionState(applyToOpportunity, undefined);

  if (state?.ok) return <FormMessage ok message={state.message} />;

  return (
    <form action={action} className="card space-y-4 p-5">
      <input type="hidden" name="opportunityId" value={opportunityId} />
      <FormMessage message={state?.message} />
      <TextArea
        name="message"
        label="Message to the organization"
        hint="Say why you're a good fit. Your profile and portfolio are shared automatically."
        errors={state?.errors?.message}
        defaultValue={state?.values?.message}
        maxLength={1500}
        required
      />
      <SubmitButton pendingText="Sending…">Send application</SubmitButton>
    </form>
  );
}
