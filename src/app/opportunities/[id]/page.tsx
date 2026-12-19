import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/forms/apply-form";
import { Avatar } from "@/components/avatar";
import { Badge, STATUS_TONE } from "@/components/badge";
import { APPLICATION_STATUS, OPPORTUNITY_TYPES } from "@/lib/constants";
import { getCurrentUser } from "@/lib/dal";
import { db } from "@/lib/db";
import { daysLeft, formatDate, timeAgo } from "@/lib/utils";

async function getOpportunity(id: string) {
  return db.opportunity.findUnique({
    where: { id },
    include: {
      organization: { select: { id: true, name: true, slug: true, about: true, city: true, industry: true } },
      _count: { select: { applications: true } },
    },
  });
}

export async function generateMetadata({ params }: PageProps<"/opportunities/[id]">): Promise<Metadata> {
  const o = await getOpportunity((await params).id);
  return o ? { title: o.title, description: o.description.slice(0, 160) } : {};
}

export default async function OpportunityPage({ params }: PageProps<"/opportunities/[id]">) {
  const { id } = await params;
  const [o, viewer] = await Promise.all([getOpportunity(id), getCurrentUser()]);
  if (!o) notFound();

  const left = daysLeft(o.deadline);
  const accepting = o.status === "OPEN" && (left === null || left >= 0);
  const isOwner = viewer?.organization?.id === o.organization.id;
  const myApplication = viewer?.talent
    ? await db.application.findUnique({
        where: { opportunityId_talentId: { opportunityId: o.id, talentId: viewer.talent.id } },
        select: { status: true, createdAt: true },
      })
    : null;
  const requirements = o.requirements.split("\n").map((r) => r.trim()).filter(Boolean);

  return (
    <div className="container-page py-12">
      <Link href="/opportunities" className="text-sm font-medium text-stone-500 hover:text-ink-700">← All opportunities</Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <article>
          <div className="flex flex-wrap gap-2">
            <Badge tone="saffron">{OPPORTUNITY_TYPES[o.type]}</Badge>
            <Badge tone="ink">{o.discipline}</Badge>
            {o.remote && <Badge tone="blue">Remote</Badge>}
            {!accepting && <Badge tone="red">Closed</Badge>}
          </div>
          <h1 className="mt-4 font-display text-4xl leading-tight font-bold">{o.title}</h1>
          <p className="mt-3 text-stone-600">
            <Link href={`/organizations/${o.organization.slug}`} className="font-medium text-ink-700 hover:underline">
              {o.organization.name}
            </Link>{" "}
            · posted {timeAgo(o.createdAt)}
          </p>

          <section className="mt-8" aria-labelledby="desc">
            <h2 id="desc" className="text-xl font-semibold">About the opportunity</h2>
            <p className="mt-3 leading-relaxed whitespace-pre-line text-stone-700">{o.description}</p>
          </section>

          {requirements.length > 0 && (
            <section className="mt-8" aria-labelledby="req">
              <h2 id="req" className="text-xl font-semibold">What we&apos;re looking for</h2>
              <ul className="mt-3 space-y-2">
                {requirements.map((r) => (
                  <li key={r} className="flex gap-3 text-stone-700">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron-400" />
                    {r}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10" aria-labelledby="apply">
            <h2 id="apply" className="text-xl font-semibold">Apply</h2>
            <div className="mt-4">
              {isOwner ? (
                <div className="card p-5 text-sm text-stone-700">
                  This is your opportunity.{" "}
                  <Link href={`/dashboard/opportunities/${o.id}`} className="font-semibold text-ink-700 hover:underline">
                    Review {o._count.applications} {o._count.applications === 1 ? "applicant" : "applicants"} →
                  </Link>
                </div>
              ) : myApplication ? (
                <div className="card flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
                  <span>You applied on {formatDate(myApplication.createdAt)}.</span>
                  <Badge tone={STATUS_TONE[myApplication.status]}>{APPLICATION_STATUS[myApplication.status]}</Badge>
                </div>
              ) : !accepting ? (
                <p className="card p-5 text-sm text-stone-600">This opportunity is no longer accepting applications.</p>
              ) : !viewer ? (
                <div className="card p-5 text-sm text-stone-700">
                  <Link href={`/login?next=/opportunities/${o.id}`} className="font-semibold text-ink-700 hover:underline">Log in</Link>{" "}
                  or{" "}
                  <Link href="/signup?role=TALENT" className="font-semibold text-ink-700 hover:underline">create a talent profile</Link>{" "}
                  to apply.
                </div>
              ) : viewer.role !== "TALENT" ? (
                <p className="card p-5 text-sm text-stone-600">Only talent accounts can apply to opportunities.</p>
              ) : (
                <ApplyForm opportunityId={o.id} />
              )}
            </div>
          </section>
        </article>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
          <dl className="card divide-y divide-stone-100 text-sm">
            {[
              ["Compensation", o.compensation || "On request"],
              ["Location", [o.city, o.remote ? "Remote" : ""].filter(Boolean).join(" · ") || "—"],
              ["Deadline", o.deadline ? `${formatDate(o.deadline)}${left !== null && left >= 0 ? ` (${left} days left)` : ""}` : "Rolling"],
              ["Applicants", String(o._count.applications)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-5 py-3.5">
                <dt className="text-stone-500">{k}</dt>
                <dd className="text-right font-medium text-stone-800">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <Avatar name={o.organization.name} square />
              <div>
                <p className="font-semibold">{o.organization.name}</p>
                <p className="text-sm text-stone-500">{o.organization.industry} · {o.organization.city}</p>
              </div>
            </div>
            <p className="mt-3 line-clamp-4 text-sm text-stone-600">{o.organization.about}</p>
            <Link href={`/organizations/${o.organization.slug}`} className="mt-3 inline-block text-sm font-semibold text-ink-700 hover:underline">
              View organization →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
