import { useId } from "react";

import { BITE, BRAND, CRACKER_HOLES, CRACKER_PATH } from "@/lib/brand";
import { cn } from "@/lib/cn";

/**
 * A cracker with a bite out of it. On hover (when inside a .group), crumbs fall from the bite.
 */
export function LogoMark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 overflow-visible", className)} aria-hidden>
      <defs>
        <mask id={id}>
          <rect x="-8" y="-8" width="80" height="80" fill="#fff" />
          {BITE.map(([cx, cy, r]) => (
            <circle key={cx} cx={cx} cy={cy} r={r} />
          ))}
        </mask>
      </defs>
      <g mask={`url(#${id})`} className="origin-center transition-transform duration-300 [transform-box:fill-box] group-hover:-rotate-6">
        <path d={CRACKER_PATH} fill={BRAND.crust} />
        <path d={CRACKER_PATH} fill={BRAND.dough} transform="translate(32 32) scale(.86) translate(-32 -32)" />
        <g fill={BRAND.holes} opacity=".6">
          {CRACKER_HOLES.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.1" />
          ))}
        </g>
      </g>
      {/* Crumbs: hidden until hover, then they drop out of the bite. */}
      <g fill={BRAND.crust} className="crumbs">
        <circle cx="50" cy="20" r="1.8" />
        <circle cx="56" cy="24" r="1.3" />
        <circle cx="47" cy="14" r="1.1" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("group inline-flex items-center gap-2", className)}>
      <LogoMark className="size-9" />
      <span className="display text-[1.65rem] leading-none tracking-[-0.03em]">CrunchLy</span>
    </span>
  );
}
