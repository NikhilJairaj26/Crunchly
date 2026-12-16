import { cn } from "@/lib/cn";

/** The "Tasted" mark: a spoon, filled once you've had a taste. */
export function SpoonIcon({ filled, className }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6", className)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M12 2.6c3 0 4.6 3 4.6 5.6S14.700 13 12 13s-4.600-2.200-4.600-4.800S9 2.600 12 2.600Z" fill={filled ? "currentColor" : "none"} />
      <path d="M12 13v8.400" strokeWidth={filled ? 2.4 : 1.8} />
    </svg>
  );
}
