import type { NextRequest } from "next/server";
import { searchOpportunities } from "@/lib/queries";

/**
 * GET /api/opportunities?q=&type=&discipline=&city=&remote=1&sort=deadline&page=1
 * Public, read-only JSON API over open opportunities.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const result = await searchOpportunities({
    q: sp.get("q")?.trim() || undefined,
    type: sp.get("type") ?? undefined,
    discipline: sp.get("discipline") ?? undefined,
    city: sp.get("city")?.trim() || undefined,
    remote: sp.get("remote") === "1",
    sort: sp.get("sort") ?? undefined,
    page: Number(sp.get("page")) || 1,
  });

  return Response.json({
    total: result.total,
    page: result.page,
    pages: result.pages,
    data: result.items.map(({ _count, ...o }) => ({
      ...o,
      applicants: _count.applications,
      url: `${req.nextUrl.origin}/opportunities/${o.id}`,
    })),
  });
}
