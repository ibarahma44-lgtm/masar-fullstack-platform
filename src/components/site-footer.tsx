import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-stone-200 bg-white">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-sm text-sm text-stone-500">
            Masar (<bdi lang="ar">مسار</bdi>, “path”) helps creative people find their next step, and helps organizations find them.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-600">
          <Link href="/talents" className="hover:text-ink-700">Browse talents</Link>
          <Link href="/opportunities" className="hover:text-ink-700">Browse opportunities</Link>
          <Link href="/signup" className="hover:text-ink-700">Create an account</Link>
          <a href="/api/opportunities" className="hover:text-ink-700">Public API</a>
        </nav>
      </div>
    </footer>
  );
}
