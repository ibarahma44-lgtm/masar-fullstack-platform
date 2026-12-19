import Link from "next/link";
import { OpportunityCard, TalentCard } from "@/components/cards";
import { DISCIPLINES } from "@/lib/constants";
import { platformStats, searchOpportunities, searchTalents } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, talents, opportunities] = await Promise.all([
    platformStats(),
    searchTalents({ availability: "OPEN" }),
    searchOpportunities({}),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <svg className="absolute -top-10 right-0 h-[420px] w-[720px] text-saffron-100 max-md:opacity-50" viewBox="0 0 720 420" fill="none">
            <path d="M0 360C160 360 180 120 360 120S560 360 720 360" stroke="currentColor" strokeWidth="56" strokeLinecap="round" />
          </svg>
        </div>
        <div className="container-page relative grid gap-12 pt-16 pb-20 md:grid-cols-[1.2fr_1fr] md:pt-24">
          <div>
            <p className="eyebrow">Creative talent · Real opportunities</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.1] font-bold sm:text-5xl md:text-6xl">
              Find your path in the creative world.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-stone-600">
              Masar connects illustrators, designers, photographers, writers and performers with the studios,
              foundations and companies looking for them.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup?role=TALENT" className="btn-primary">
                I&apos;m a creative talent
              </Link>
              <Link href="/signup?role=ORGANIZATION" className="btn-accent">
                I&apos;m hiring
              </Link>
            </div>
            <form action="/opportunities" className="mt-10 flex max-w-lg gap-2" role="search">
              <label htmlFor="hero-q" className="sr-only">Search opportunities</label>
              <input id="hero-q" name="q" className="input rounded-full" placeholder="Search jobs, internships, open calls…" />
              <button className="btn-ghost shrink-0">Search</button>
            </form>
          </div>

          <dl className="grid grid-cols-2 gap-4 self-center">
            {[
              { label: "Creative talents", value: stats.talents },
              { label: "Organizations", value: stats.organizations },
              { label: "Open opportunities", value: stats.openOpportunities },
              { label: "Portfolio works", value: stats.works },
            ].map((s) => (
              <div key={s.label} className="card p-6">
                <dt className="text-sm text-stone-500">{s.label}</dt>
                <dd className="mt-1 font-display text-4xl font-bold text-ink-800">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Disciplines */}
      <section className="container-page" aria-labelledby="disciplines">
        <h2 id="disciplines" className="sr-only">Browse by discipline</h2>
        <ul className="flex flex-wrap gap-2">
          {DISCIPLINES.map((d) => (
            <li key={d}>
              <Link
                href={`/talents?discipline=${encodeURIComponent(d)}`}
                className="block rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700 transition hover:border-ink-500 hover:text-ink-700"
              >
                {d}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Latest opportunities */}
      <section className="container-page mt-20" aria-labelledby="latest-opps">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Just posted</p>
            <h2 id="latest-opps" className="mt-2 font-display text-3xl font-bold">Latest opportunities</h2>
          </div>
          <Link href="/opportunities" className="text-sm font-semibold text-ink-700 hover:underline">
            View all →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {opportunities.items.slice(0, 3).map((o) => (
            <OpportunityCard key={o.id} o={o} />
          ))}
        </div>
      </section>

      {/* Talents */}
      <section className="container-page mt-20" aria-labelledby="talents">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Open to work</p>
            <h2 id="talents" className="mt-2 font-display text-3xl font-bold">Meet the talents</h2>
          </div>
          <Link href="/talents" className="text-sm font-semibold text-ink-700 hover:underline">
            Browse all →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {talents.items.slice(0, 6).map((t) => (
            <TalentCard key={t.slug} t={t} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="container-page mt-24" aria-labelledby="how">
        <h2 id="how" className="text-center font-display text-3xl font-bold">How Masar works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[
            {
              title: "For talents",
              tone: "bg-ink-800 text-ink-50",
              steps: [
                "Create your profile and pick your discipline",
                "Publish your best work in a portfolio",
                "Apply to jobs, freelance projects and open calls",
                "Follow every application's status in one place",
              ],
            },
            {
              title: "For organizations",
              tone: "bg-saffron-100 text-ink-900",
              steps: [
                "Set up your organization page",
                "Post an opportunity in a few minutes",
                "Search talents by discipline, city and availability",
                "Shortlist, accept or decline applicants",
              ],
            },
          ].map((col) => (
            <div key={col.title} className={`rounded-3xl p-8 ${col.tone}`}>
              <h3 className="font-display text-2xl font-bold text-inherit">{col.title}</h3>
              <ol className="mt-6 space-y-4">
                {col.steps.map((s, i) => (
                  <li key={s} className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-semibold ring-1 ring-current/30">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
