import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { AVAILABILITY_TONE, Badge } from "@/components/badge";
import { EmptyState } from "@/components/empty-state";
import { AVAILABILITY } from "@/lib/constants";
import { getCurrentUser } from "@/lib/dal";
import { db } from "@/lib/db";
import { hueFrom, splitSkills } from "@/lib/utils";

async function getTalent(slug: string) {
  return db.talentProfile.findUnique({
    where: { slug },
    include: { user: { select: { name: true } }, works: { orderBy: { year: "desc" } } },
  });
}

export async function generateMetadata({ params }: PageProps<"/talents/[slug]">): Promise<Metadata> {
  const t = await getTalent((await params).slug);
  return t ? { title: t.user.name, description: t.headline } : {};
}

export default async function TalentPage({ params }: PageProps<"/talents/[slug]">) {
  const { slug } = await params;
  const [t, viewer] = await Promise.all([getTalent(slug), getCurrentUser()]);
  if (!t || (!t.onboarded && viewer?.talent?.id !== t.id)) notFound();
  const isOwner = viewer?.talent?.id === t.id;
  const skills = splitSkills(t.skills);

  return (
    <div className="container-page py-12">
      <Link href="/talents" className="text-sm font-medium text-stone-500 hover:text-ink-700">← All talents</Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <Avatar name={t.user.name} size="xl" />
          <h1 className="mt-5 font-display text-3xl font-bold">{t.user.name}</h1>
          <p className="mt-1 text-stone-600">{t.headline}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge tone="ink">{t.discipline}</Badge>
            <Badge tone={AVAILABILITY_TONE[t.availability]}>{AVAILABILITY[t.availability]}</Badge>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Based in</dt>
              <dd className="text-right font-medium">{[t.city, t.country].filter(Boolean).join(", ")}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Remote work</dt>
              <dd className="font-medium">{t.remote ? "Yes" : "On-site only"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Experience</dt>
              <dd className="font-medium">{t.yearsExperience} {t.yearsExperience === 1 ? "year" : "years"}</dd>
            </div>
          </dl>
          {t.website && (
            <a href={t.website} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-6 w-full">
              Visit website ↗
            </a>
          )}
          {isOwner && (
            <Link href="/dashboard/profile" className="btn-primary mt-3 w-full">Edit profile</Link>
          )}
        </aside>

        <div className="space-y-10">
          <section aria-labelledby="about">
            <h2 id="about" className="font-display text-2xl font-bold">About</h2>
            <p className="mt-3 leading-relaxed whitespace-pre-line text-stone-700">{t.bio}</p>
            {skills.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Skills">
                {skills.map((s) => (
                  <li key={s} className="rounded-full bg-white px-3 py-1 text-sm text-stone-700 ring-1 ring-stone-200">{s}</li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="portfolio">
            <div className="flex items-center justify-between">
              <h2 id="portfolio" className="font-display text-2xl font-bold">Portfolio</h2>
              {isOwner && <Link href="/dashboard/portfolio/new" className="btn-ghost btn-sm">+ Add work</Link>}
            </div>
            {t.works.length ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {t.works.map((w) => {
                  const hue = hueFrom(w.title);
                  return (
                    <article key={w.id} className="card overflow-hidden">
                      <div
                        aria-hidden="true"
                        className="flex h-36 items-end p-4"
                        style={{ background: `linear-gradient(135deg, hsl(${hue} 50% 88%), hsl(${(hue + 50) % 360} 60% 78%))` }}
                      >
                        <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-stone-700">{w.category}</span>
                      </div>
                      <div className="p-5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-semibold">{w.title}</h3>
                          <span className="text-xs text-stone-500">{w.year}</span>
                        </div>
                        <p className="mt-2 text-sm text-stone-600">{w.description}</p>
                        {w.link && (
                          <a href={w.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-ink-700 hover:underline">
                            View project ↗
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState title="No works published yet" />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
