import type { Metadata } from "next";
import Link from "next/link";
import { WorkForm } from "@/components/forms/content-forms";
import { requireTalent } from "@/lib/dal";

export const metadata: Metadata = { title: "Add work" };

export default async function NewWorkPage() {
  await requireTalent();
  return (
    <>
      <Link href="/dashboard/portfolio" className="text-sm font-medium text-stone-500 hover:text-ink-700">← Portfolio</Link>
      <h1 className="mt-3 font-display text-3xl font-bold">Add a work</h1>
      <div className="card mt-6 p-6 sm:p-8">
        <WorkForm />
      </div>
    </>
  );
}
