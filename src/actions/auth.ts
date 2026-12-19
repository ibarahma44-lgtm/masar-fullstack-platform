"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { slugify } from "@/lib/utils";
import { FormState, LoginSchema, SignupSchema, formValues } from "@/lib/validation";

async function uniqueSlug(base: string, taken: (slug: string) => Promise<boolean>) {
  const root = slugify(base);
  let slug = root;
  for (let i = 2; await taken(slug); i++) slug = `${root}-${i}`;
  return slug;
}

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = SignupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values: formValues(formData) };
  }
  const { name, email, password, role } = parsed.data;

  if (await db.user.findUnique({ where: { email }, select: { id: true } })) {
    return { errors: { email: ["An account with this email already exists."] }, values: formValues(formData) };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user =
    role === "TALENT"
      ? await db.user.create({
          data: {
            name, email, role, passwordHash,
            talent: {
              create: {
                slug: await uniqueSlug(name, async (s) => !!(await db.talentProfile.findUnique({ where: { slug: s } }))),
              },
            },
          },
        })
      : await db.user.create({
          data: {
            name, email, role, passwordHash,
            organization: {
              create: {
                name,
                slug: await uniqueSlug(name, async (s) => !!(await db.organizationProfile.findUnique({ where: { slug: s } }))),
              },
            },
          },
        });

  await createSession({ userId: user.id, role: user.role });
  redirect("/onboarding");
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = LoginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, values: formValues(formData) };
  }
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  // Same message for unknown email and wrong password, so accounts can't be enumerated.
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { message: "Email or password is incorrect.", values: formValues(formData) };
  }
  await createSession({ userId: user.id, role: user.role });

  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
