import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-stone-100 text-stone-700",
  ink: "bg-ink-50 text-ink-700 ring-1 ring-ink-100",
  saffron: "bg-saffron-50 text-saffron-500 ring-1 ring-saffron-100",
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  red: "bg-red-50 text-red-700 ring-1 ring-red-100",
  blue: "bg-sky-50 text-sky-700 ring-1 ring-sky-100",
};

export type BadgeTone = keyof typeof TONES;

export function Badge({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: BadgeTone; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", TONES[tone], className)}>
      {children}
    </span>
  );
}

export const STATUS_TONE: Record<string, BadgeTone> = {
  PENDING: "neutral",
  SHORTLISTED: "blue",
  ACCEPTED: "green",
  DECLINED: "red",
  OPEN: "green",
  CLOSED: "neutral",
};

export const AVAILABILITY_TONE: Record<string, BadgeTone> = {
  OPEN: "green",
  LIMITED: "saffron",
  UNAVAILABLE: "neutral",
};
