import type { Metadata } from "next";
import Link from "next/link";
import { withdrawApplication } from "@/actions/applications";
import { Badge, STATUS_TONE } from "@/components/badge";
import { ConfirmButton } from "@/components/confirm-button";
import { EmptyState } from "@/components/empty-state";
import { APPLICATION_STATUS, OPPORTUNITY_TYPES } from "@/lib/constants";
import { requireTalent } from "@/lib/dal";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "My applications" };

export default async function ApplicationsPage() {
  const user = await requireTalent();
  const apps = await db.application.findMany({
    where: { talentId: user.talent.id },
    orderBy: { createdAt: "desc" },
    include: {
      opportunity: { select: { id: true, title: true, type: true, organization: { select: { name: true, slug: true } } } },
    },
  });

  return (
    <>
      <h1 className="font-display text-3xl font-bold">My applications</h1>
      <p className="mt-1 text-stone-600">You can withdraw an application while it is still pending.</p>

      {apps.length ? (
        <ul className="mt-6 space-y-4">
          {apps.map((a) => (
            <li key={a.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Badge tone="saffron">{OPPORTUNITY_TYPES[a.opportunity.type]}</Badge>
                  <h2 className="mt-2 text-lg font-semibold">
                    <Link href={`/opportunities/${a.opportunity.id}`} className="hover:underline">{a.opportunity.title}</Link>
                  </h2>
                  <p className="text-sm text-stone-500">
                    {a.opportunity.organization.name} · applied {formatDate(a.createdAt)}
                  </p>
                </div>
                <Badge tone={STATUS_TONE[a.status]} className="text-sm">{APPLICATION_STATUS[a.status]}</Badge>
              </div>
              <p className="mt-3 line-clamp-3 rounded-xl bg-stone-50 p-3 text-sm text-stone-600">{a.message}</p>
              {a.status === "PENDING" && (
                <form action={withdrawApplication} className="mt-3">
                  <input type="hidden" name="id" value={a.id} />
                  <ConfirmButton message="Withdraw this application?">Withdraw</ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6">
          <EmptyState title="You haven't applied to anything yet">
            <Link href="/opportunities" className="font-medium text-ink-700 hover:underline">Browse opportunities →</Link>
          </EmptyState>
        </div>
      )}
    </>
  );
}
