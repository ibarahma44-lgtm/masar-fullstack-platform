import Link from "next/link";
import { logout } from "@/actions/auth";
import { getCurrentUser } from "@/lib/dal";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { Avatar } from "@/components/avatar";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-sand/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-8">
          <Logo />
          <NavLinks
            links={[
              { href: "/talents", label: "Talents" },
              { href: "/opportunities", label: "Opportunities" },
            ]}
          />
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="btn-ghost btn-sm hidden sm:inline-flex">
              Dashboard
            </Link>
            <Link href="/dashboard" className="sm:hidden" aria-label="Dashboard">
              <Avatar name={user.name} size="sm" />
            </Link>
            <span className="hidden items-center gap-2 text-sm text-stone-600 md:flex">
              <Avatar name={user.name} size="sm" />
              {user.name}
            </span>
            <form action={logout} className="hidden sm:block">
              <button className="text-sm font-medium text-stone-500 hover:text-ink-700">Log out</button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn btn-sm px-2 text-ink-800 hover:text-ink-600 sm:px-3.5">
              Log in
            </Link>
            <Link href="/signup" className="btn-primary btn-sm">
              Join<span className="max-sm:hidden"> Masar</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
