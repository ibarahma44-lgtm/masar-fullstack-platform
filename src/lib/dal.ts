import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";

/** The signed-in user with their profile, or null. Never includes the password hash. */
export const getCurrentUser = cache(async () => {
  const session = await readSession();
  if (!session) return null;
  return db.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      talent: { select: { id: true, slug: true, onboarded: true } },
      organization: { select: { id: true, slug: true, name: true, onboarded: true } },
    },
  });
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Redirects to /login when signed out. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireTalent() {
  const user = await requireUser();
  if (user.role !== "TALENT" || !user.talent) redirect("/dashboard");
  return { ...user, talent: user.talent };
}

export async function requireOrganization() {
  const user = await requireUser();
  if (user.role !== "ORGANIZATION" || !user.organization) redirect("/dashboard");
  return { ...user, organization: user.organization };
}
