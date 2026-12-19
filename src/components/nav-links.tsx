"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavLinks({ links, vertical = false }: { links: { href: string; label: string }[]; vertical?: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label={vertical ? "Dashboard" : "Main"}>
      <ul className={cn("flex gap-1", vertical ? "flex-row overflow-x-auto md:flex-col" : "items-center")}>
        {links.map((l) => {
          const active = vertical ? pathname === l.href : pathname.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition",
                  vertical && "md:rounded-xl md:px-4 md:py-2.5",
                  active ? "bg-ink-100 text-ink-800" : "text-stone-600 hover:bg-white hover:text-ink-800",
                )}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
