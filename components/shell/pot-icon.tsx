import { cn } from "@/lib/cn";

/** A pot with a lid. Steam rises when the parent .group is hovered or focused. */
export function PotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-[1.3em] overflow-visible", className)} aria-hidden>
      <g className="pot-steam" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M9 5.2c-.8-.9.8-1.6 0-2.6" />
        <path d="M12 5c-.8-.9.8-1.7 0-2.8" />
        <path d="M15 5.2c-.8-.9.8-1.6 0-2.6" />
      </g>
      <path d="M11 7.2h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4.5 9.2h15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M5.5 11h13v5.5a3.5 3.5 0 0 1-3.5 3.5H9a3.5 3.5 0 0 1-3.5-3.5V11Z" fill="currentColor" />
      <path d="M5.5 12.6H3.3M18.5 12.6h2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
