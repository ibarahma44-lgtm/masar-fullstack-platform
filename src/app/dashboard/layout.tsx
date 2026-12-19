import { redirect } from "next/navigation";
import { logout } from "@/actions/auth";
import { NavLinks } from "@/components/nav-links";
import { getCurrentUser } from "@/lib/dal";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  // Pages repeat their own checks through the DAL; this only picks the navigation.
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  if ((user.talent && !user.talent.onboarded) || (user.organization && !user.organization.onboarded)) {
    redirect("/onboarding");
  }

  const links =
    user.role === "TALENT"
      ? [
          { href: "/dashboard", label: "Overview" },
          { href: "/dashboard/applications", label: "My applications" },
          { href: "/dashboard/portfolio", label: "Portfolio" },
          { href: "/dashboard/profile", label: "Edit profile" },
          { href: `/talents/${user.talent?.slug}`, label: "View public profile ↗" },
        ]
      : [
          { href: "/dashboard", label: "Overview" },
          { href: "/dashboard/opportunities", label: "Opportunities" },
          { href: "/dashboard/opportunities/new", label: "Post an opportunity" },
          { href: "/dashboard/profile", label: "Edit organization" },
          { href: `/organizations/${user.organization?.slug}`, label: "View public page ↗" },
        ];

  return (
    <div className="container-page grid gap-8 py-10 md:grid-cols-[220px_1fr]">
      <aside className="md:sticky md:top-24 md:h-fit">
        <p className="mb-3 hidden px-4 text-xs font-semibold tracking-wider text-stone-400 uppercase md:block">
          {user.role === "TALENT" ? "Talent" : "Organization"} dashboard
        </p>
        <NavLinks links={links} vertical />
        <form action={logout} className="mt-2 sm:hidden">
          <button className="px-3 py-1.5 text-sm font-medium text-stone-500 hover:text-ink-700">Log out</button>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
