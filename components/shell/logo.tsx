import { cn } from "@/lib/cn";

/** A cracker with a bite taken out of it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <path
        d="M7 3h13.2a5 5 0 0 0 7.8 6.2V25a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z"
        fill="var(--saffron)"
      />
      <g fill="#7a4a14" opacity="0.55">
        <circle cx="9.5" cy="10" r="1.3" />
        <circle cx="16" cy="10.5" r="1.3" />
        <circle cx="9.5" cy="16.5" r="1.3" />
        <circle cx="16" cy="17" r="1.3" />
        <circle cx="22.5" cy="17" r="1.3" />
        <circle cx="9.5" cy="23" r="1.3" />
        <circle cx="16" cy="23.5" r="1.3" />
        <circle cx="22.5" cy="23.5" r="1.3" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="display text-[1.6rem] leading-none">CrunchLy</span>
    </span>
  );
}
