"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireOrganization, requireTalent } from "@/lib/dal";
import { ApplicationSchema, FormState, formValues } from "@/lib/validation";

export async function applyToOpportunity(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireTalent();
  if (!user.talent.onboarded) redirect("/onboarding");

  const opportunityId = String(formData.get("opportunityId") ?? "");
  const parsed = ApplicationSchema.safeParse({ message: formData.get("message") });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values: formValues(formData) };
  }

  const opp = await db.opportunity.findUnique({ where: { id: opportunityId }, select: { status: true, deadline: true } });
  if (!opp || opp.status !== "OPEN" || (opp.deadline && opp.deadline < new Date())) {
    return { message: "This opportunity is no longer accepting applications." };
  }

  const existing = await db.application.findUnique({
    where: { opportunityId_talentId: { opportunityId, talentId: user.talent.id } },
    select: { id: true },
  });
  if (existing) return { message: "You have already applied to this opportunity." };

  await db.application.create({
    data: { opportunityId, talentId: user.talent.id, message: parsed.data.message },
  });
  revalidatePath(`/opportunities/${opportunityId}`);
  revalidatePath("/dashboard/applications");
  return { ok: true, message: "Application sent. You can follow its status in your dashboard." };
}

export async function withdrawApplication(formData: FormData) {
  const user = await requireTalent();
  const id = String(formData.get("id") ?? "");
  await db.application.deleteMany({ where: { id, talentId: user.talent.id, status: "PENDING" } });
  revalidatePath("/dashboard/applications");
}

const STATUSES = ["PENDING", "SHORTLISTED", "ACCEPTED", "DECLINED"] as const;

export async function setApplicationStatus(formData: FormData) {
  const user = await requireOrganization();
  const id = String(formData.get("id") ?? "");
  const status = STATUSES.find((s) => s === formData.get("status"));
  if (!status) return;

  // Only the organization that owns the opportunity may change an application.
  const app = await db.application.findFirst({
    where: { id, opportunity: { organizationId: user.organization.id } },
    select: { opportunityId: true },
  });
  if (!app) return;

  await db.application.update({ where: { id }, data: { status } });
  revalidatePath(`/dashboard/opportunities/${app.opportunityId}`);
}
