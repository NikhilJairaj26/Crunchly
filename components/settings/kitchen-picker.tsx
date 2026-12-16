"use client";

import { Check } from "@phosphor-icons/react";

import { DIETS, GEAR } from "@/lib/kitchen";
import { cn } from "@/lib/cn";

/** Tick the equipment you have. Each item is a small paper label that gets taped down when selected. */
export function GearPicker({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">What&apos;s in your kitchen</legend>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {GEAR.map((g) => {
          const on = value.includes(g.key);
          return (
            <label
              key={g.key}
              className={cn(
                "relative flex cursor-pointer flex-col gap-0.5 rounded-xl px-3.5 py-3 transition-[background-color,box-shadow,transform] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-text",
                on ? "bg-paper shadow-[0_0_0_2px_var(--accent),0_10px_18px_-14px_var(--paper-shadow)]" : "bg-paper/60 shadow-[0_0_0_1px_var(--paper-edge)] hover:bg-paper",
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() => onChange(on ? value.filter((k) => k !== g.key) : [...value, g.key])}
              />
              <span className="flex items-center justify-between gap-2 text-[0.95rem] font-semibold text-ink">
                {g.label}
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-md transition-colors",
                    on ? "bg-accent text-accent-ink" : "shadow-[inset_0_0_0_1.5px_var(--line)]",
                  )}
                  aria-hidden
                >
                  {on ? <Check size={13} weight="bold" /> : null}
                </span>
              </span>
              <span className="text-[0.8125rem] leading-snug text-ink-2">{g.hint}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function DietPicker({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">What you eat</legend>
      <div className="flex flex-wrap gap-2.5">
        {DIETS.map((d) => {
          const on = value === d.key;
          return (
            <label
              key={d.key}
              className={cn(
                "font-hand cursor-pointer px-4 pt-2 pb-1.5 text-[1.1rem] leading-none transition-transform odd:-rotate-1 even:rotate-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-text",
                on ? "tape text-ink" : "paper-label hover:-translate-y-px",
              )}
            >
              <input type="radio" name="diet" className="sr-only" checked={on} onChange={() => onChange(d.key)} />
              {d.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
