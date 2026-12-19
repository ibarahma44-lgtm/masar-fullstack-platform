import type { Metadata } from "next";
import Link from "next/link";
import { deleteWork } from "@/actions/works";
import { ConfirmButton } from "@/components/confirm-button";
import { EmptyState } from "@/components/empty-state";
import { requireTalent } from "@/lib/dal";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Portfolio" };

export default async function PortfolioPage() {
  const user = await requireTalent();
  const works = await db.work.findMany({ where: { talentId: user.talent.id }, orderBy: { year: "desc" } });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Portfolio</h1>
          <p className="mt-1 text-stone-600">Published works appear on your public profile.</p>
        </div>
        <Link href="/dashboard/portfolio/new" className="btn-primary">+ Add work</Link>
      </div>

      {works.length ? (
        <ul className="card mt-6 divide-y divide-stone-100">
          {works.map((w) => (
            <li key={w.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="font-medium">{w.title}</p>
                <p className="text-sm text-stone-500">{w.category} · {w.year}</p>
              </div>
              <form action={deleteWork}>
                <input type="hidden" name="id" value={w.id} />
                <ConfirmButton message={`Delete “${w.title}”? This cannot be undone.`}>Delete</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6">
          <EmptyState title="Your portfolio is empty">Profiles with at least two works get noticed more often.</EmptyState>
        </div>
      )}
    </>
  );
}
