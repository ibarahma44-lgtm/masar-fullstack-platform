import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setApplicationStatus } from "@/actions/applications";
import { setOpportunityStatus } from "@/actions/opportunities";
import { Avatar } from "@/components/avatar";
import { Badge, STATUS_TONE } from "@/components/badge";
import { EmptyState } from "@/components/empty-state";
import { APPLICATION_STATUS } from "@/lib/constants";
import { requireOrganization } from "@/lib/dal";
import { db } from "@/lib/db";
import { cn, param, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage opportunity" };

const FILTERS = ["ALL", "PENDING", "SHORTLISTED", "ACCEPTED", "DECLINED"] as const;

export default async function ManageOpportunityPage({ params, searchParams }: PageProps<"/dashboard/opportunities/[id]">) {
  const user = await requireOrganization();
  const { id } = await params;
  const status = param((await searchParams).status);
  const filter = FILTERS.find((f) => f === status) ?? "ALL";

  const opp = await db.opportunity.findFirst({
    where: { id, organizationId: user.organization.id },
    include: {
      applications: {
        orderBy: { createdAt: "desc" },
        include: {
          talent: { select: { slug: true, headline: true, discipline: true, city: true, user: { select: { name: true } } } },
        },
      },
    },
  });
  if (!opp) notFound();

  const counts = Object.fromEntries(FILTERS.map((f) => [f, f === "ALL" ? opp.applications.length : opp.applications.filter((a) => a.status === f).length]));
  const shown = filter === "ALL" ? opp.applications : opp.applications.filter((a) => a.status === filter);

  return (
    <>
      <Link href="/dashboard/opportunities" className="text-sm font-medium text-stone-500 hover:text-ink-700">← Opportunities</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">{opp.title}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm">
            <Badge tone={STATUS_TONE[opp.status]}>{opp.status === "OPEN" ? "Open" : "Closed"}</Badge>
            <Link href={`/opportunities/${opp.id}`} className="font-medium text-ink-700 hover:underline">View public page ↗</Link>
          </div>
        </div>
        <form action={setOpportunityStatus}>
          <input type="hidden" name="id" value={opp.id} />
          <input type="hidden" name="status" value={opp.status === "OPEN" ? "CLOSED" : "OPEN"} />
          <button className="btn-ghost">{opp.status === "OPEN" ? "Close applications" : "Reopen applications"}</button>
        </form>
      </div>

      <nav aria-label="Filter applicants" className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f}
            href={f === "ALL" ? `?` : `?status=${f}`}
            aria-current={filter === f ? "page" : undefined}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium",
              filter === f ? "bg-ink-800 text-white" : "border border-stone-200 bg-white text-stone-700 hover:border-ink-500",
            )}
          >
            {f === "ALL" ? "All" : APPLICATION_STATUS[f]} ({counts[f]})
          </Link>
        ))}
      </nav>

      {shown.length ? (
        <ul className="mt-5 space-y-4">
          {shown.map((a) => (
            <li key={a.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={a.talent.user.name} />
                  <div>
                    <Link href={`/talents/${a.talent.slug}`} className="font-semibold hover:underline">{a.talent.user.name}</Link>
                    <p className="text-sm text-stone-500">{a.talent.headline}</p>
                    <p className="text-xs text-stone-400">{a.talent.discipline} · {a.talent.city} · applied {timeAgo(a.createdAt)}</p>
                  </div>
                </div>
                <Badge tone={STATUS_TONE[a.status]}>{APPLICATION_STATUS[a.status]}</Badge>
              </div>
              <p className="mt-4 rounded-xl bg-stone-50 p-4 text-sm leading-relaxed whitespace-pre-line text-stone-700">{a.message}</p>
              <form action={setApplicationStatus} className="mt-4 flex flex-wrap gap-2">
                <input type="hidden" name="id" value={a.id} />
                {(["SHORTLISTED", "ACCEPTED", "DECLINED", "PENDING"] as const)
                  .filter((s) => s !== a.status)
                  .map((s) => (
                    <button
                      key={s}
                      name="status"
                      value={s}
                      className={cn(
                        "btn btn-sm border",
                        s === "ACCEPTED" && "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
                        s === "SHORTLISTED" && "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100",
                        s === "DECLINED" && "border-red-200 bg-white text-red-700 hover:bg-red-50",
                        s === "PENDING" && "border-stone-200 bg-white text-stone-600 hover:bg-stone-50",
                      )}
                    >
                      {s === "PENDING" ? "Move back to pending" : s === "SHORTLISTED" ? "Shortlist" : s === "ACCEPTED" ? "Accept" : "Decline"}
                    </button>
                  ))}
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5">
          <EmptyState title={filter === "ALL" ? "No applications yet" : `No ${APPLICATION_STATUS[filter].toLowerCase()} applications`}>
            {filter === "ALL" && "Share the public link to reach more talents."}
          </EmptyState>
        </div>
      )}
    </>
  );
}
