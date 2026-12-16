import { cn } from "@/lib/cn";

/** A small chilli-red count on an icon. The parent must be positioned, and say the number to screen readers itself. */
export function CountBadge({ count, className }: { count?: number; className?: string }) {
  if (!count) return null;
  return (
    <span aria-hidden className={cn("absolute -top-1 left-4 min-w-[1.15rem] rounded-full bg-beet px-1 text-center text-[0.68rem] leading-[1.15rem] font-bold text-paper tabular", className)}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
