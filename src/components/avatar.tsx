import { cn, hueFrom, initials } from "@/lib/utils";

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-20 w-20 text-2xl",
  xl: "h-28 w-28 text-3xl",
};

export function Avatar({ name, size = "md", square = false }: { name: string; size?: keyof typeof SIZES; square?: boolean }) {
  const hue = hueFrom(name);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold text-white select-none",
        square ? "rounded-2xl" : "rounded-full",
        SIZES[size],
      )}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 45% 42%), hsl(${(hue + 40) % 360} 55% 55%))` }}
    >
      {initials(name)}
    </span>
  );
}
