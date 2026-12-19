import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/forms/auth-forms";
import { getCurrentUser } from "@/lib/dal";
import { param } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getCurrentUser()) redirect("/dashboard");
  const next = param((await searchParams).next);

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your Masar account.">
      <LoginForm next={next} />
      <p className="mt-6 text-center text-sm text-stone-600">
        New to Masar?{" "}
        <Link href="/signup" className="font-semibold text-ink-700 hover:underline">Create an account</Link>
      </p>
      <details className="mt-6 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
        <summary className="cursor-pointer font-medium text-stone-700">Demo accounts</summary>
        <p className="mt-2">
          Talent: <code>sara-bianchi@demo.masar.app</code>
          <br />
          Organization: <code>pixel-forge@demo.masar.app</code>
          <br />
          Password: <code>masar-demo-2026</code>
        </p>
      </details>
    </AuthShell>
  );
}
