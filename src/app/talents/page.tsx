import type { Metadata } from "next";
import Link from "next/link";
import { TalentCard } from "@/components/cards";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { DISCIPLINES } from "@/lib/constants";
import { searchTalents } from "@/lib/queries";
import { param } from "@/lib/utils";

export const metadata: Metadata = { title: "Talents" };

export default async function TalentsPage({ searchParams }: PageProps<"/talents">) {
  const sp = await searchParams;
  const filters = {
    q: param(sp.q),
    discipline: param(sp.discipline),
    city: param(sp.city),
    availability: param(sp.availability),
    remote: param(sp.remote) === "1",
  };
  const page = Number(param(sp.page)) || 1;
  const result = await searchTalents({ ...filters, page });
  const active = Object.values(filters).some(Boolean);

  return (
    <div className="container-page py-12">
      <header>
        <p className="eyebrow">Directory</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Creative talents</h1>
        <p className="mt-2 text-stone-600">Search by name, skill, discipline or city.</p>
      </header>

      <form className="card mt-8 grid gap-4 p-5 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end" role="search">
        <div>
          <label htmlFor="q" className="label">Keyword</label>
          <input id="q" name="q" defaultValue={filters.q} className="input" placeholder="e.g. Figma, portrait, gouache" />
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
          <label htmlFor="availability" className="label">Availability</label>
          <select id="availability" name="availability" defaultValue={filters.availability} className="input">
            <option value="">Any</option>
            <option value="OPEN">Open to work</option>
            <option value="LIMITED">Limited</option>
          </select>
        </div>
        <div className="flex items-center gap-3 md:flex-col md:items-stretch">
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input type="checkbox" name="remote" value="1" defaultChecked={filters.remote} className="h-4 w-4 accent-ink-700" />
            Remote OK
          </label>
          <button className="btn-primary">Search</button>
        </div>
      </form>

      <div className="mt-8 flex items-center justify-between text-sm text-stone-600" aria-live="polite">
        <p>
          <strong className="text-stone-900">{result.total}</strong> {result.total === 1 ? "talent" : "talents"} found
        </p>
        {active && <Link href="/talents" className="font-medium text-ink-700 hover:underline">Clear filters</Link>}
      </div>

      {result.items.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((t) => <TalentCard key={t.slug} t={t} />)}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState title="No talents match these filters">Try a broader keyword or remove a filter.</EmptyState>
        </div>
      )}

      <Pagination
        page={result.page}
        pages={result.pages}
        basePath="/talents"
        params={{ ...filters, remote: filters.remote ? "1" : "" }}
      />
    </div>
  );
}
