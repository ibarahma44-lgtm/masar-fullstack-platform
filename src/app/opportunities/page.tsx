import type { Metadata } from "next";
import Link from "next/link";
import { OpportunityCard } from "@/components/cards";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { DISCIPLINES, OPPORTUNITY_TYPES } from "@/lib/constants";
import { searchOpportunities } from "@/lib/queries";
import { cn, param } from "@/lib/utils";

export const metadata: Metadata = { title: "Opportunities" };

export default async function OpportunitiesPage({ searchParams }: PageProps<"/opportunities">) {
  const sp = await searchParams;
  const filters = {
    q: param(sp.q),
    type: param(sp.type),
    discipline: param(sp.discipline),
    city: param(sp.city),
    remote: param(sp.remote) === "1",
    sort: param(sp.sort),
  };
  const page = Number(param(sp.page)) || 1;
  const result = await searchOpportunities({ ...filters, page });
  const active = Boolean(filters.q || filters.type || filters.discipline || filters.city || filters.remote);
  const baseParams = { ...filters, remote: filters.remote ? "1" : "" };
  const typeHref = (type: string) => {
    const s = new URLSearchParams({ ...baseParams, type });
    for (const [k, v] of [...s.entries()]) if (!v) s.delete(k);
    return `/opportunities?${s}`;
  };

  return (
    <div className="container-page py-12">
      <header>
        <p className="eyebrow">Opportunities</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Jobs, internships & open calls</h1>
        <p className="mt-2 text-stone-600">Only opportunities that are still accepting applications are shown.</p>
      </header>

      <nav aria-label="Opportunity type" className="mt-8 flex flex-wrap gap-2">
        {[["", "All types"], ...Object.entries(OPPORTUNITY_TYPES)].map(([value, label]) => (
          <Link
            key={value}
            href={typeHref(value)}
            aria-current={filters.type === value ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition",
              filters.type === value ? "bg-ink-800 text-white" : "border border-stone-200 bg-white text-stone-700 hover:border-ink-500",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>

      <form className="card mt-4 grid gap-4 p-5 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end" role="search">
        {filters.type && <input type="hidden" name="type" value={filters.type} />}
        <div>
          <label htmlFor="q" className="label">Keyword</label>
          <input id="q" name="q" defaultValue={filters.q} className="input" placeholder="Title, organization, keyword" />
        </div>
        <div>
          <label htmlFor="discipline" className="label">Discipline</label>
          <select id="discipline" name="discipline" defaultValue={filters.discipline} className="input">
            <option value="">All</option>
            {DISCIPLINES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="city" className="label">City</label>
          <input id="city" name="city" defaultValue={filters.city} className="input" placeholder="Any" />
        </div>
        <div>
          <label htmlFor="sort" className="label">Sort by</label>
          <select id="sort" name="sort" defaultValue={filters.sort} className="input">
            <option value="">Newest first</option>
            <option value="deadline">Closing soonest</option>
          </select>
        </div>
        <div className="flex items-center gap-3 md:flex-col md:items-stretch">
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input type="checkbox" name="remote" value="1" defaultChecked={filters.remote} className="h-4 w-4 accent-ink-700" />
            Remote only
          </label>
          <button className="btn-primary">Search</button>
        </div>
      </form>

      <div className="mt-8 flex items-center justify-between text-sm text-stone-600" aria-live="polite">
        <p>
          <strong className="text-stone-900">{result.total}</strong> open {result.total === 1 ? "opportunity" : "opportunities"}
        </p>
        {active && <Link href="/opportunities" className="font-medium text-ink-700 hover:underline">Clear filters</Link>}
      </div>

      {result.items.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((o) => <OpportunityCard key={o.id} o={o} />)}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState title="No open opportunities match">Try another type or clear the filters.</EmptyState>
        </div>
      )}

      <Pagination page={result.page} pages={result.pages} basePath="/opportunities" params={baseParams} />
    </div>
  );
}
