import type { Metadata } from "next";
import Link from "next/link";
import { Badge, STATUS_TONE } from "@/components/badge";
import { EmptyState } from "@/components/empty-state";
import { OPPORTUNITY_TYPES } from "@/lib/constants";
import { requireOrganization } from "@/lib/dal";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Your opportunities" };

export default async function OrgOpportunitiesPage() {
  const user = await requireOrganization();
  const opps = await db.opportunity.findMany({
    where: { organizationId: user.organization.id },
    orderBy: [{ status: "desc" }, { createdAt: "desc" }],
    include: { applications: { select: { status: true } } },
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Your opportunities</h1>
        <Link href="/dashboard/opportunities/new" className="btn-primary">+ Post opportunity</Link>
      </div>

      {opps.length ? (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs tracking-wide text-stone-500 uppercase">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Opportunity</th>
                <th scope="col" className="px-5 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Applicants</th>
                <th scope="col" className="px-5 py-3 font-medium">Deadline</th>
                <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {opps.map((o) => {
                const pending = o.applications.filter((a) => a.status === "PENDING").length;
                return (
                  <tr key={o.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-stone-900">{o.title}</p>
                      <p className="text-xs text-stone-500">{OPPORTUNITY_TYPES[o.type]} · {o.discipline}</p>
                    </td>
                    <td className="px-5 py-4"><Badge tone={STATUS_TONE[o.status]}>{o.status === "OPEN" ? "Open" : "Closed"}</Badge></td>
                    <td className="px-5 py-4">
                      {o.applications.length}
                      {pending > 0 && <span className="ml-2 text-xs font-medium text-saffron-500">{pending} new</span>}
                    </td>
                    <td className="px-5 py-4 text-stone-600">{o.deadline ? formatDate(o.deadline) : "Rolling"}</td>
                    <td className="px-5 py-4 text-right">
                      <Link href={`/dashboard/opportunities/${o.id}`} className="btn-ghost btn-sm">Manage</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState title="No opportunities yet">
            <Link href="/dashboard/opportunities/new" className="font-medium text-ink-700 hover:underline">Post your first one →</Link>
          </EmptyState>
        </div>
      )}
    </>
  );
}
