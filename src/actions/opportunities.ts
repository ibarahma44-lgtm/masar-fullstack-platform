"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireOrganization } from "@/lib/dal";
import { FormState, OpportunitySchema, formValues } from "@/lib/validation";

export async function createOpportunity(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireOrganization();
  if (!user.organization.onboarded) redirect("/onboarding");

  const parsed = OpportunitySchema.safeParse({
    ...Object.fromEntries(formData),
    remote: formData.get("remote") === "on",
  });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values: formValues(formData) };
  }
  const { deadline, ...data } = parsed.data;
  if (!data.remote && !data.city) {
    return { errors: { city: ["Add a city, or mark the opportunity as remote."] }, values: formValues(formData) };
  }

  const opp = await db.opportunity.create({
    data: {
      ...data,
      deadline: deadline ? new Date(`${deadline}T23:59:59`) : null,
      organizationId: user.organization.id,
    },
  });
  revalidatePath("/opportunities");
  redirect(`/dashboard/opportunities/${opp.id}`);
}

export async function setOpportunityStatus(formData: FormData) {
  const user = await requireOrganization();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status") === "CLOSED" ? "CLOSED" : "OPEN";
  await db.opportunity.updateMany({ where: { id, organizationId: user.organization.id }, data: { status } });
  revalidatePath(`/dashboard/opportunities/${id}`);
  revalidatePath(`/opportunities/${id}`);
  revalidatePath("/opportunities");
}
