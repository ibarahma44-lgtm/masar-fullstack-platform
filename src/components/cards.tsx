import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { AVAILABILITY_TONE, Badge } from "@/components/badge";
import { AVAILABILITY, OPPORTUNITY_TYPES } from "@/lib/constants";
import type { OpportunityCardData, TalentCardData } from "@/lib/queries";
import { daysLeft, splitSkills, timeAgo } from "@/lib/utils";

export function TalentCard({ t }: { t: TalentCardData }) {
  const skills = splitSkills(t.skills);
  return (
    <article className="card group relative flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-4">
        <Avatar name={t.user.name} size="md" />
        <div className="min-w-0">
          <h3 className="truncate font-semibold">
            <Link href={`/talents/${t.slug}`} className="after:absolute after:inset-0 focus:outline-none">
              {t.user.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm text-stone-600">{t.headline}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Badge tone="ink">{t.discipline}</Badge>
        <Badge tone={AVAILABILITY_TONE[t.availability]}>{AVAILABILITY[t.availability]}</Badge>
      </div>
      {skills.length > 0 && (
        <p className="mt-3 line-clamp-1 text-xs text-stone-500">{skills.slice(0, 4).join(" · ")}</p>
      )}
      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-stone-500">
        <span>
          {t.city}
          {t.remote && " · Remote OK"}
        </span>
        <span>
          {t._count.works} {t._count.works === 1 ? "work" : "works"}
        </span>
      </div>
    </article>
  );
}

export function OpportunityCard({ o }: { o: OpportunityCardData }) {
  const left = daysLeft(o.deadline);
  return (
    <article className="card group relative flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <Badge tone="saffron">{OPPORTUNITY_TYPES[o.type]}</Badge>
        <span className="text-xs text-stone-500">{timeAgo(o.createdAt)}</span>
      </div>
      <h3 className="mt-3 text-lg leading-snug font-semibold">
        <Link href={`/opportunities/${o.id}`} className="after:absolute after:inset-0 focus:outline-none">
          {o.title}
        </Link>
      </h3>
      <p className="mt-1 flex items-center gap-2 text-sm text-stone-600">
        <Avatar name={o.organization.name} size="sm" square />
        {o.organization.name}
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Badge tone="ink">{o.discipline}</Badge>
        {o.remote && <Badge tone="blue">Remote</Badge>}
        {o.city && <Badge>{o.city}</Badge>}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs text-stone-500">
        <span className="font-medium text-stone-700">{o.compensation || "Compensation on request"}</span>
        {left !== null && (
          <span className={left <= 7 ? "font-medium text-red-600" : undefined}>
            {left <= 0 ? "Closes today" : `${left}d left`}
          </span>
        )}
      </div>
    </article>
  );
}
