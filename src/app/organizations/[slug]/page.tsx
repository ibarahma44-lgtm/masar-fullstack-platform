import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { OpportunityCard } from "@/components/cards";
import { EmptyState } from "@/components/empty-state";
import { db } from "@/lib/db";

async function getOrganization(slug: string) {
  return db.organizationProfile.findUnique({
    where: { slug },
    include: {
      opportunities: {
        where: { status: "OPEN", OR: [{ deadline: null }, { deadline: { gte: new Date() } }] },
        orderBy: { createdAt: "desc" },
        select: {
          id: true, title: true, type: true, discipline: true, city: true, remote: true,
          compensation: true, deadline: true, createdAt: true,
          organization: { select: { name: true, slug: true } },
          _count: { select: { applications: true } },
        },
      },
    },
  });
}

export async function generateMetadata({ params }: PageProps<"/organizations/[slug]">): Promise<Metadata> {
  const org = await getOrganization((await params).slug);
  return org ? { title: org.name, description: org.about.slice(0, 160) } : {};
}

export default async function OrganizationPage({ params }: PageProps<"/organizations/[slug]">) {
  const org = await getOrganization((await params).slug);
  if (!org || !org.onboarded) notFound();

  return (
    <div className="container-page py-12">
      <div className="card flex flex-col gap-6 p-8 sm:flex-row sm:items-center">
        <Avatar name={org.name} size="xl" square />
        <div className="flex-1">
          <h1 className="font-display text-4xl font-bold">{org.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="ink">{org.industry}</Badge>
            <Badge>{[org.city, org.country].filter(Boolean).join(", ")}</Badge>
            {org.size && <Badge>{org.size} people</Badge>}
          </div>
          <p className="mt-4 max-w-2xl leading-relaxed text-stone-700">{org.about}</p>
          {org.website && (
            <a href={org.website} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-ink-700 hover:underline">
              {org.website.replace(/^https?:\/\//, "")} ↗
            </a>
          )}
        </div>
      </div>

      <section className="mt-12" aria-labelledby="open">
        <h2 id="open" className="font-display text-2xl font-bold">Open opportunities ({org.opportunities.length})</h2>
        {org.opportunities.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {org.opportunities.map((o) => <OpportunityCard key={o.id} o={o} />)}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState title="No open opportunities right now">
              <Link href="/opportunities" className="font-medium text-ink-700 hover:underline">Browse other opportunities</Link>
            </EmptyState>
          </div>
        )}
      </section>
    </div>
  );
}
