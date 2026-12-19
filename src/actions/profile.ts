"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireOrganization, requireTalent } from "@/lib/dal";
import { FormState, OrganizationProfileSchema, TalentProfileSchema, formValues } from "@/lib/validation";

function normalizeSkills(raw: string) {
  const seen = new Set<string>();
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()))
    .slice(0, 15)
    .join(", ");
}

export async function saveTalentProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireTalent();
  const parsed = TalentProfileSchema.safeParse({
    ...Object.fromEntries(formData),
    remote: formData.get("remote") === "on",
  });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values: formValues(formData) };
  }

  const firstTime = !user.talent.onboarded;
  await db.talentProfile.update({
    where: { id: user.talent.id },
    data: { ...parsed.data, skills: normalizeSkills(parsed.data.skills), onboarded: true },
  });
  revalidatePath(`/talents/${user.talent.slug}`);
  revalidatePath("/talents");

  if (firstTime) redirect("/dashboard?welcome=1");
  return { ok: true, message: "Profile saved." };
}

export async function saveOrganizationProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireOrganization();
  const parsed = OrganizationProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values: formValues(formData) };
  }

  const firstTime = !user.organization.onboarded;
  await db.$transaction([
    db.organizationProfile.update({
      where: { id: user.organization.id },
      data: { ...parsed.data, onboarded: true },
    }),
    db.user.update({ where: { id: user.id }, data: { name: parsed.data.name } }),
  ]);
  revalidatePath(`/organizations/${user.organization.slug}`);

  if (firstTime) redirect("/dashboard?welcome=1");
  return { ok: true, message: "Profile saved." };
}
