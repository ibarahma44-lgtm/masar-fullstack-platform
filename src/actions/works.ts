"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireTalent } from "@/lib/dal";
import { FormState, WorkSchema, formValues } from "@/lib/validation";

export async function createWork(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireTalent();
  const parsed = WorkSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values: formValues(formData) };
  }
  await db.work.create({ data: { ...parsed.data, talentId: user.talent.id } });
  revalidatePath(`/talents/${user.talent.slug}`);
  redirect("/dashboard/portfolio");
}

export async function deleteWork(formData: FormData) {
  const user = await requireTalent();
  const id = String(formData.get("id") ?? "");
  // deleteMany with the owner in the filter: a talent can only delete their own work.
  await db.work.deleteMany({ where: { id, talentId: user.talent.id } });
  revalidatePath("/dashboard/portfolio");
  revalidatePath(`/talents/${user.talent.slug}`);
}
