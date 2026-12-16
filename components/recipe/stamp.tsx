import { useId } from "react";

import { cn } from "@/lib/cn";

/** An inked rubber stamp: TASTED on liked recipes, MADE IT on notes from people who cooked. Rough edges come from an SVG turbulence filter. */
export function TastedStamp({ className, animate, text = "TASTED" }: { className?: string; animate?: boolean; text?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 140 64" className={cn("text-stamp", animate && "stamp-press", className)} aria-hidden>
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.3" result="speckle" />
          <feComposite in="SourceGraphic" in2="speckle" operator="in" result="inked" />
          <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" seed="3" result="wobble" />
          <feDisplacementMap in="inked" in2="wobble" scale="2.2" />
        </filter>
      </defs>
      <g filter={`url(#${id})`} fill="none" stroke="currentColor">
        <rect x="4" y="4" width="132" height="56" rx="9" strokeWidth="4" />
        <rect x="11" y="11" width="118" height="42" rx="5" strokeWidth="1.6" />
        <text
          x="70"
          y="41"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          style={{ font: "800 26px var(--font-bricolage)", letterSpacing: "0.12em", fontStretch: "80%" }}
        >
          {text}
        </text>
      </g>
    </svg>
  );
}

/** Small stamp glyph for buttons (same shape, no texture). */
export function StampIcon({ filled, className }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-[1.35em]", className)} aria-hidden>
      {/* handle */}
      <path d="M9.5 3.5h5a1.5 1.5 0 0 1 1.5 1.5v1.2c0 .9-.6 1.6-1.4 2l-.6.3v2h-4v-2l-.6-.3c-.8-.4-1.4-1.1-1.4-2V5a1.5 1.5 0 0 1 1.5-1.5Z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      {/* base */}
      <rect x="4.5" y="10.5" width="15" height="5" rx="1.4" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" />
      {/* ink line */}
      <path d="M5 19.5h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity={filled ? 1 : 0.45} />
    </svg>
  );
}
