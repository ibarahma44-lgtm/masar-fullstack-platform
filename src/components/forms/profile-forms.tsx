"use client";

import { useActionState } from "react";
import { saveOrganizationProfile, saveTalentProfile } from "@/actions/profile";
import { Checkbox, Field, FormMessage, Select, SubmitButton, TextArea } from "@/components/form";
import { AVAILABILITY, DISCIPLINES, ORG_SIZES } from "@/lib/constants";

type TalentValues = {
  headline: string; bio: string; discipline: string; skills: string; city: string; country: string;
  remote: boolean; availability: string; yearsExperience: number; website: string;
};

export function TalentProfileForm({ initial, submitLabel }: { initial: TalentValues; submitLabel: string }) {
  const [state, action] = useActionState(saveTalentProfile, undefined);
  const v = (k: keyof TalentValues) => state?.values?.[k] ?? String(initial[k] ?? "");
  const e = state?.errors ?? {};

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage message={state?.message} ok={state?.ok} />
      <Field name="headline" label="Headline" placeholder="e.g. Editorial illustrator & children's book artist" defaultValue={v("headline")} errors={e.headline} maxLength={100} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Select name="discipline" label="Main discipline" options={DISCIPLINES} placeholder="Choose…" defaultValue={v("discipline")} errors={e.discipline} />
        <Field name="yearsExperience" label="Years of experience" type="number" min={0} max={60} defaultValue={v("yearsExperience")} errors={e.yearsExperience} />
      </div>
      <TextArea name="bio" label="About you" rows={6} defaultValue={v("bio")} errors={e.bio} maxLength={1200} />
      <Field name="skills" label="Skills" hint="Separate with commas, e.g. Figma, Prototyping, User research" defaultValue={v("skills")} errors={e.skills} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="city" label="City" autoComplete="address-level2" defaultValue={v("city")} errors={e.city} />
        <Field name="country" label="Country" autoComplete="country-name" defaultValue={v("country")} errors={e.country} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          name="availability"
          label="Availability"
          options={Object.entries(AVAILABILITY).map(([value, label]) => ({ value, label }))}
          defaultValue={v("availability")}
          errors={e.availability}
        />
        <Field name="website" label="Website or portfolio link (optional)" type="url" placeholder="https://" defaultValue={v("website")} errors={e.website} />
      </div>
      <Checkbox name="remote" label="I'm open to remote work" defaultChecked={state?.values ? state.values.remote === "on" : initial.remote} />
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}

type OrgValues = { name: string; industry: string; about: string; city: string; country: string; size: string; website: string };

export function OrganizationProfileForm({ initial, submitLabel }: { initial: OrgValues; submitLabel: string }) {
  const [state, action] = useActionState(saveOrganizationProfile, undefined);
  const v = (k: keyof OrgValues) => state?.values?.[k] ?? initial[k];
  const e = state?.errors ?? {};

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage message={state?.message} ok={state?.ok} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Organization name" autoComplete="organization" defaultValue={v("name")} errors={e.name} />
        <Field name="industry" label="Industry" placeholder="e.g. Publishing, Technology" defaultValue={v("industry")} errors={e.industry} />
      </div>
      <TextArea name="about" label="About the organization" rows={6} defaultValue={v("about")} errors={e.about} maxLength={1200} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Field name="city" label="City" defaultValue={v("city")} errors={e.city} />
        <Field name="country" label="Country" defaultValue={v("country")} errors={e.country} />
        <Select name="size" label="Team size" options={ORG_SIZES} placeholder="Choose…" defaultValue={v("size")} errors={e.size} />
      </div>
      <Field name="website" label="Website (optional)" type="url" placeholder="https://" defaultValue={v("website")} errors={e.website} />
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
