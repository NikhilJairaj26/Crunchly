/** A fridge, drawn to match Phosphor's icons (there isn't one in the set). */
export function FridgeIcon({ size = 24, weight = "regular", className }: { size?: number; weight?: "regular" | "fill"; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" className={className} aria-hidden>
      {weight === "fill" ? (
        <>
          <path d="M184 24H72a16 16 0 0 0-16 16v176a16 16 0 0 0 16 16h112a16 16 0 0 0 16-16V40a16 16 0 0 0-16-16Z" fill="currentColor" />
          <path d="M56 104h144" stroke="var(--counter, #fff)" strokeWidth="14" />
          <path d="M88 60v20M88 128v36" stroke="var(--counter, #fff)" strokeWidth="16" strokeLinecap="round" />
        </>
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
          <rect x="56" y="24" width="144" height="208" rx="16" />
          <path d="M56 104h144M88 60v20M88 128v36" />
        </g>
      )}
    </svg>
  );
}
