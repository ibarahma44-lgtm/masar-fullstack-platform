import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  pages,
  basePath,
  params,
}: {
  page: number;
  pages: number;
  basePath: string;
  params: Record<string, string>;
}) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams({ ...params, page: String(p) });
    for (const [k, v] of [...sp.entries()]) if (!v) sp.delete(k);
    return `${basePath}?${sp.toString()}`;
  };
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1">
      {page > 1 && (
        <Link href={href(page - 1)} className="btn-ghost btn-sm" rel="prev">
          ← Previous
        </Link>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-sm",
            p === page ? "bg-ink-800 text-white" : "text-stone-600 hover:bg-white",
          )}
        >
          {p}
        </Link>
      ))}
      {page < pages && (
        <Link href={href(page + 1)} className="btn-ghost btn-sm" rel="next">
          Next →
        </Link>
      )}
    </nav>
  );
}
