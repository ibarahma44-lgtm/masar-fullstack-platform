import type { NextRequest } from "next/server";
import { searchTalents } from "@/lib/queries";
import { splitSkills } from "@/lib/utils";

/**
 * GET /api/talents?q=&discipline=&city=&availability=OPEN&remote=1&page=1
 * Public, read-only JSON API over talent profiles. Never exposes emails.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const result = await searchTalents({
    q: sp.get("q")?.trim() || undefined,
    discipline: sp.get("discipline") ?? undefined,
    city: sp.get("city")?.trim() || undefined,
    availability: sp.get("availability") ?? undefined,
    remote: sp.get("remote") === "1",
    page: Number(sp.get("page")) || 1,
  });

  return Response.json({
    total: result.total,
    page: result.page,
    pages: result.pages,
    data: result.items.map((t) => ({
      name: t.user.name,
      slug: t.slug,
      headline: t.headline,
      discipline: t.discipline,
      skills: splitSkills(t.skills),
      city: t.city,
      country: t.country,
      remote: t.remote,
      availability: t.availability,
      works: t._count.works,
      url: `${req.nextUrl.origin}/talents/${t.slug}`,
    })),
  });
}
