import type { Metadata } from "next";
import Link from "next/link";
import { Badge, STATUS_TONE } from "@/components/badge";
import { EmptyState } from "@/components/empty-state";
import { APPLICATION_STATUS, OPPORTUNITY_TYPES } from "@/lib/constants";
import { requireUser } from "@/lib/dal";
import { db } from "@/lib/db";
import { searchOpportunities } from "@/lib/queries";
import { param, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold text-ink-800">{value}</p>
    </>
  );
  return href ? (
    <Link href={href} className="card p-5 transition hover:shadow-md">{body}</Link>
  ) : (
    <div className="card p-5">{body}</div>
  );
}

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser();
  const welcome = param((await searchParams).welcome) === "1";

  const header = (
    <header className="mb-8">
      {welcome && (
        <p role="status" className="mb-6 rounded-2xl bg-saffron-50 px-5 py-4 text-sm text-ink-900 ring-1 ring-saffron-100">
          🎉 Your profile is live. {user.role === "TALENT" ? "Add a few works to your portfolio, then start applying." : "Post your first opportunity to start receiving applications."}
        </p>
      )}
      <h1 className="font-display text-3xl font-bold">Hello, {user.role === "TALENT" ? user.name.split(" ")[0] : user.name}</h1>
      <p className="mt-1 text-stone-600">Here&apos;s what&apos;s happening with your account.</p>
    </header>
  );

  if (user.role === "TALENT" && user.talent) {
    const talentId = user.talent.id;
    const [apps, worksCount, grouped, discipline] = await Promise.all([
      db.application.findMany({
        where: { talentId },
        orderBy: { updatedAt: "desc" },
        take: 5,
        include: { opportunity: { select: { id: true, title: true, organization: { select: { name: true } } } } },
      }),
      db.work.count({ where: { talentId } }),
      db.application.groupBy({ by: ["status"], where: { talentId }, _count: true }),
      db.talentProfile.findUnique({ where: { id: talentId }, select: { discipline: true } }),
    ]);
    const count = (s: string) => grouped.find((g) => g.status === s)?._count ?? 0;
    const recommended = await searchOpportunities({ discipline: discipline?.discipline });

    return (
      <>
        {header}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Applications" value={grouped.reduce((n, g) => n + g._count, 0)} href="/dashboard/applications" />
          <Stat label="Shortlisted" value={count("SHORTLISTED")} href="/dashboard/applications" />
          <Stat label="Accepted" value={count("ACCEPTED")} href="/dashboard/applications" />
          <Stat label="Portfolio works" value={worksCount} href="/dashboard/portfolio" />
        </div>

        <section className="mt-10" aria-labelledby="recent">
          <h2 id="recent" className="text-xl font-semibold">Recent applications</h2>
          {apps.length ? (
            <ul className="card mt-4 divide-y divide-stone-100">
              {apps.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <Link href={`/opportunities/${a.opportunity.id}`} className="font-medium hover:underline">{a.opportunity.title}</Link>
                    <p className="text-sm text-stone-500">{a.opportunity.organization.name} · updated {timeAgo(a.updatedAt)}</p>
                  </div>
                  <Badge tone={STATUS_TONE[a.status]}>{APPLICATION_STATUS[a.status]}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <EmptyState title="No applications yet">
                <Link href="/opportunities" className="font-medium text-ink-700 hover:underline">Find an opportunity →</Link>
              </EmptyState>
            </div>
          )}
        </section>

        {recommended.items.length > 0 && (
          <section className="mt-10" aria-labelledby="rec">
            <h2 id="rec" className="text-xl font-semibold">Recommended for {discipline?.discipline}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {recommended.items.slice(0, 4).map((o) => (
                <li key={o.id} className="card p-4">
                  <Badge tone="saffron">{OPPORTUNITY_TYPES[o.type]}</Badge>
                  <Link href={`/opportunities/${o.id}`} className="mt-2 block font-medium hover:underline">{o.title}</Link>
                  <p className="text-sm text-stone-500">{o.organization.name}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </>
    );
  }

  const orgId = user.organization!.id;
  const [opps, pending, pendingCount] = await Promise.all([
    db.opportunity.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { applications: true } } },
    }),
    db.application.findMany({
      where: { status: "PENDING", opportunity: { organizationId: orgId } },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        talent: { select: { headline: true, user: { select: { name: true } } } },
        opportunity: { select: { id: true, title: true } },
      },
    }),
    db.application.count({ where: { status: "PENDING", opportunity: { organizationId: orgId } } }),
  ]);
  const totalApps = opps.reduce((n, o) => n + o._count.applications, 0);

  return (
    <>
      {header}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open opportunities" value={opps.filter((o) => o.status === "OPEN").length} href="/dashboard/opportunities" />
        <Stat label="Total applications" value={totalApps} href="/dashboard/opportunities" />
        <Stat label="Waiting for review" value={pendingCount} />
      </div>

      <section className="mt-10" aria-labelledby="review">
        <div className="flex items-center justify-between">
          <h2 id="review" className="text-xl font-semibold">New applicants to review</h2>
          <Link href="/dashboard/opportunities/new" className="btn-primary btn-sm">+ Post opportunity</Link>
        </div>
        {pending.length ? (
          <ul className="card mt-4 divide-y divide-stone-100">
            {pending.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-medium">{a.talent.user.name}</p>
                  <p className="text-sm text-stone-500">for {a.opportunity.title} · {timeAgo(a.createdAt)}</p>
                </div>
                <Link href={`/dashboard/opportunities/${a.opportunity.id}`} className="btn-ghost btn-sm">Review</Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyState title="You're all caught up">New applications will appear here.</EmptyState>
          </div>
        )}
      </section>
    </>
  );
}
