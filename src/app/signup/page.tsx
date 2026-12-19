import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { SignupForm } from "@/components/forms/auth-forms";
import { getCurrentUser } from "@/lib/dal";
import { param } from "@/lib/utils";

export const metadata: Metadata = { title: "Join Masar" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  if (await getCurrentUser()) redirect("/dashboard");
  const role = param((await searchParams).role);

  return (
    <AuthShell title="Join Masar" subtitle="Free for talents and organizations.">
      <SignupForm defaultRole={role === "ORGANIZATION" ? "ORGANIZATION" : "TALENT"} />
      <p className="mt-6 text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-ink-700 hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}
