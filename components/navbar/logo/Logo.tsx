"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";

const LOGO_TEXT = "Crunchly";
const FONT_SIZE = 30; // matches text-3xl (1.875rem @ 16px root)
const FONT_WEIGHT = 700;
const FONT_FAMILY =
  "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const BASE_COLOR = "#B45309";

// Deterministic pseudo-random per letter, so each candle's timing is a
// little different but consistent across renders.
function seedFor(i: number) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type Box = { x: number; y: number; width: number; height: number };

// Native SVG animateTransform, not CSS. CSS transform-box: fill-box on
// nested rotating/scaling groups is where the old flame's "glitching" came
// from — browsers disagree on how to recompute that origin once a parent
// is already transformed, so the pivot point can jump frame to frame.
// animateTransform rotates/scales around an explicit numeric pivot with no
// bounding-box ambiguity at all, so this never jitters.
function CandleIcon({ box, seed }: { box: Box; seed: number }) {
  const cx = box.x + box.width / 2;
  const bodyBottom = box.y + box.height;
  const bodyWidth = Math.max(6, Math.min(box.width * 0.6, box.height * 0.46));
  const bodyHeight = box.height * 0.82;
  const bodyTop = bodyBottom - bodyHeight;
  const wickTopY = bodyTop - 5;

  const swayDur = (5 + seed * 2).toFixed(2);
  const flickDur = (0.7 + seed * 0.4).toFixed(2);
  const glowDur = (2.6 + seed * 1.2).toFixed(2);

  return (
    <>
      {/* Candle body, colored from the same amber family as the letter
          itself (not a generic cream candle), sized off THIS letter's own
          measured box so tall letters get a taller candle and short ones
          get a shorter, stubbier one. */}
      <rect
        x={cx - bodyWidth / 2}
        y={bodyTop}
        width={bodyWidth}
        height={bodyHeight}
        rx={bodyWidth * 0.18}
        fill="url(#candle-body-grad)"
      />
      <ellipse
        cx={cx}
        cy={bodyTop}
        rx={bodyWidth / 2}
        ry={bodyWidth * 0.17}
        fill="url(#candle-rim-grad)"
      />

      <g transform={`translate(${cx}, ${wickTopY})`}>
        <path
          d="M-0.8 -1 Q -0.35 2 -0.7 6 L 0.7 6 Q 0.35 2 0.8 -1 Z"
          fill="#2b2118"
        />

        {/* Sway: a single rotate-only animateTransform, uneven angles at
            uneven keyTimes = wind, without any other property changing at
            the same time. Single-property loops are what stay organic
            instead of looking like a bug. */}
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-3 0 0;4 0 0;-2 0 0;7 0 0;-4 0 0;2 0 0;-3 0 0"
            keyTimes="0;0.15;0.35;0.5;0.68;0.85;1"
            calcMode="spline"
            keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"
            dur={`${swayDur}s`}
            repeatCount="indefinite"
          />

          <circle cx={0} cy={-6} r={10} fill="url(#candle-glow-grad)" style={{ filter: "blur(1.5px)" }}>
            <animate
              attributeName="opacity"
              values="0.35;0.6;0.35"
              dur={`${glowDur}s`}
              repeatCount="indefinite"
            />
          </circle>

          {/* Flicker: a second, independent scale-only loop layered on
              top of the sway. Two unsynced single-property native
              animations combine into something that reads as organic. */}
          <g>
            <animateTransform
              attributeName="transform"
              type="scale"
              values="0.94 0.94;1.08 1.08;0.94 0.94"
              dur={`${flickDur}s`}
              repeatCount="indefinite"
            />
            <path
              transform="translate(-5, -19)"
              d="M5 0.3C5 3.3 1.8 4.7 1.8 8.2c0 2 1.4 3.7 3.2 3.7s3.2-1.7 3.2-3.7c0-1.6-0.9-2.3-1.2-3.6C6.8 5.5 5.9 5 5.9 6.3 5.9 4 5 3.3 5 0.3Z"
              fill="url(#flame-grad)"
            />
          </g>
        </g>
      </g>
    </>
  );
}

export default function Logo() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [boxes, setBoxes] = useState<Box[] | null>(null);
  const tspanRefs = useRef<(SVGTSpanElement | null)[]>(
    new Array(LOGO_TEXT.length).fill(null)
  );

  const measure = () => {
    const tspans = tspanRefs.current;
    if (tspans.length !== LOGO_TEXT.length || tspans.some((t) => !t)) return;
    const next: Box[] = tspans.map((t) => {
      const b = t!.getBBox();
      return { x: b.x, y: b.y, width: b.width, height: b.height };
    });
    setBoxes(next);
  };

  useLayoutEffect(() => {
    measure();
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const viewBoxWidth = 240;
  const viewBoxHeight = 52;
  const baselineY = 38;

  return (
    <Link
      href="/dashboard"
      className="relative inline-flex select-none items-baseline"
    >
      <svg
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        width={viewBoxWidth}
        height={viewBoxHeight}
        onMouseLeave={() => setHoveredIndex(null)}
        style={{ overflow: "visible" }}
      >
        <defs>
          <radialGradient id="flame-grad" cx="50%" cy="80%" r="75%">
            <stop offset="0%" stopColor="#FFF4DC" />
            <stop offset="35%" stopColor="#F5B860" />
            <stop offset="70%" stopColor="#C96A1F" />
            <stop offset="100%" stopColor="#8A3D0F" />
          </radialGradient>
          <radialGradient id="candle-glow-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(196,111,26,0.5)" />
            <stop offset="50%" stopColor="rgba(180,83,9,0.18)" />
            <stop offset="100%" stopColor="rgba(180,83,9,0)" />
          </radialGradient>
          {/* Candle body gradient — every stop is a shade of the SAME
              brand amber (#B45309 family), just lighter in the middle to
              read as a rounded/cylindrical surface, not a foreign color. */}
          <linearGradient id="candle-body-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8A3D0F" />
            <stop offset="18%" stopColor="#C4691A" />
            <stop offset="50%" stopColor="#E08A2E" />
            <stop offset="82%" stopColor="#C4691A" />
            <stop offset="100%" stopColor="#8A3D0F" />
          </linearGradient>
          <radialGradient id="candle-rim-grad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#F0AE5C" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>

        {/* The logo text — original font, original brand color, always
            visible at rest. On hover a given letter fades down and its
            own candle rises in its place, sized from its own box. */}
        <text
          x={4}
          y={baselineY}
          fontSize={FONT_SIZE}
          fontWeight={FONT_WEIGHT}
          fontFamily={FONT_FAMILY}
          fill={BASE_COLOR}
        >
          {LOGO_TEXT.split("").map((letter, i) => (
            <tspan
              key={i}
              ref={(el) => {
                tspanRefs.current[i] = el;
              }}
              opacity={hoveredIndex === i ? 0.08 : 1}
              style={{ transition: "opacity 0.3s ease" }}
            >
              {letter}
            </tspan>
          ))}
        </text>

        {boxes &&
          LOGO_TEXT.split("").map((letter, i) => {
            const box = boxes[i];
            const lit = hoveredIndex === i;
            const seed = seedFor(i);

            return (
              <g key={i}>
                {/* Invisible hover target spanning the full logo height,
                    so hovering low on a short letter (like "u") still
                    registers */}
                <rect
                  x={box.x - 3}
                  y={0}
                  width={box.width + 6}
                  height={viewBoxHeight}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIndex(i)}
                  style={{ cursor: "pointer" }}
                />

                <g
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "50% 100%",
                    opacity: lit ? 1 : 0,
                    transform: lit ? "scale(1)" : "scale(0.85)",
                    transition:
                      "opacity 0.28s ease, transform 0.32s cubic-bezier(0.25,0.75,0.3,1.15)",
                    pointerEvents: "none",
                  }}
                >
                  <CandleIcon box={box} seed={seed} />
                </g>
              </g>
            );
          })}
      </svg>
    </Link>
  );
}