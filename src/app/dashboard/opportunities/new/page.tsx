import type { Metadata } from "next";
import Link from "next/link";
import { OpportunityForm } from "@/components/forms/content-forms";
import { requireOrganization } from "@/lib/dal";

export const metadata: Metadata = { title: "Post an opportunity" };

export default async function NewOpportunityPage() {
  await requireOrganization();
  return (
    <>
      <Link href="/dashboard/opportunities" className="text-sm font-medium text-stone-500 hover:text-ink-700">← Opportunities</Link>
      <h1 className="mt-3 font-display text-3xl font-bold">Post an opportunity</h1>
      <p className="mt-1 text-stone-600">It goes live immediately and appears in search.</p>
      <div className="card mt-6 p-6 sm:p-8">
        <OpportunityForm />
      </div>
    </>
  );
}
