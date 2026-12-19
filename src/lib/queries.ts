import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { PAGE_SIZE } from "@/lib/constants";

export type TalentFilters = {
  q?: string;
  discipline?: string;
  city?: string;
  availability?: string;
  remote?: boolean;
  page?: number;
};

export async function searchTalents(f: TalentFilters) {
  const where: Prisma.TalentProfileWhereInput = { onboarded: true };
  const and: Prisma.TalentProfileWhereInput[] = [];

  if (f.q) {
    // SQLite LIKE is case-insensitive for ASCII, so `contains` gives a simple full-text-ish search.
    and.push({
      OR: [
        { user: { name: { contains: f.q } } },
        { headline: { contains: f.q } },
        { skills: { contains: f.q } },
        { bio: { contains: f.q } },
      ],
    });
  }
  if (f.discipline) and.push({ discipline: f.discipline });
  if (f.city) and.push({ city: { contains: f.city } });
  if (f.availability === "OPEN" || f.availability === "LIMITED") and.push({ availability: f.availability });
  if (f.remote) and.push({ remote: true });
  if (and.length) where.AND = and;

  const page = Math.max(1, f.page ?? 1);
  const [total, items] = await Promise.all([
    db.talentProfile.count({ where }),
    db.talentProfile.findMany({
      where,
      orderBy: [{ availability: "asc" }, { updatedAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        slug: true, headline: true, discipline: true, skills: true, city: true, country: true,
        remote: true, availability: true,
        user: { select: { name: true } },
        _count: { select: { works: true } },
      },
    }),
  ]);
  return { total, items, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export type OpportunityFilters = {
  q?: string;
  type?: string;
  discipline?: string;
  city?: string;
  remote?: boolean;
  sort?: string;
  page?: number;
};

const TYPES = ["JOB", "INTERNSHIP", "FREELANCE", "OPEN_CALL"] as const;

export async function searchOpportunities(f: OpportunityFilters) {
  const where: Prisma.OpportunityWhereInput = {
    status: "OPEN",
    OR: [{ deadline: null }, { deadline: { gte: new Date() } }],
  };
  const and: Prisma.OpportunityWhereInput[] = [];

  if (f.q) {
    and.push({
      OR: [
        { title: { contains: f.q } },
        { description: { contains: f.q } },
        { organization: { name: { contains: f.q } } },
      ],
    });
  }
  const type = TYPES.find((t) => t === f.type);
  if (type) and.push({ type });
  if (f.discipline) and.push({ discipline: f.discipline });
  if (f.city) and.push({ city: { contains: f.city } });
  if (f.remote) and.push({ remote: true });
  if (and.length) where.AND = and;

  const orderBy: Prisma.OpportunityOrderByWithRelationInput =
    f.sort === "deadline" ? { deadline: { sort: "asc", nulls: "last" } } : { createdAt: "desc" };

  const page = Math.max(1, f.page ?? 1);
  const [total, items] = await Promise.all([
    db.opportunity.count({ where }),
    db.opportunity.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, title: true, type: true, discipline: true, city: true, remote: true,
        compensation: true, deadline: true, createdAt: true,
        organization: { select: { name: true, slug: true } },
        _count: { select: { applications: true } },
      },
    }),
  ]);
  return { total, items, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export type OpportunityCardData = Awaited<ReturnType<typeof searchOpportunities>>["items"][number];
export type TalentCardData = Awaited<ReturnType<typeof searchTalents>>["items"][number];

export async function platformStats() {
  const [talents, organizations, openOpportunities, works] = await Promise.all([
    db.talentProfile.count({ where: { onboarded: true } }),
    db.organizationProfile.count({ where: { onboarded: true } }),
    db.opportunity.count({ where: { status: "OPEN" } }),
    db.work.count(),
  ]);
  return { talents, organizations, openOpportunities, works };
}
