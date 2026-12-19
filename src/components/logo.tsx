import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-ink-900" aria-label="Masar home">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-ink-800" />
        <path
          d="M7 23c4 0 4-8 9-8s5 8 9 8"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-saffron-400"
        />
        <circle cx="16" cy="10" r="2.5" className="fill-white" />
      </svg>
      <span className="max-sm:sr-only">Masar</span>
    </Link>
  );
}
