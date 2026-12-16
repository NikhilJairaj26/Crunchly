"use client";

import { useState } from "react";
import { Minus, Plus } from "@phosphor-icons/react";

import type { Ingredient } from "@/lib/types";
import { formatQuantity } from "@/lib/format";
import { cn } from "@/lib/cn";

export function Ingredients({ items, servings: baseServings }: { items: Ingredient[]; servings: number }) {
  const [servings, setServings] = useState(baseServings);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const factor = servings / baseServings;

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section aria-labelledby="ingredients-heading">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="ingredients-heading" className="display text-2xl">
          Ingredients
        </h2>
        <div className="flex items-center gap-1 rounded-full bg-wash p-1" role="group" aria-label="Servings">
          <button
            type="button"
            onClick={() => setServings((s) => Math.max(1, s - 1))}
            disabled={servings <= 1}
            className="flex size-8 items-center justify-center rounded-full hover:bg-paper disabled:opacity-40"
            aria-label="Fewer servings"
          >
            <Minus size={16} weight="bold" />
          </button>
          <span className="min-w-[5.5rem] text-center text-sm font-semibold tabular" aria-live="polite">
            {servings} {servings === 1 ? "serving" : "servings"}
          </span>
          <button
            type="button"
            onClick={() => setServings((s) => Math.min(99, s + 1))}
            className="flex size-8 items-center justify-center rounded-full hover:bg-paper"
            aria-label="More servings"
          >
            <Plus size={16} weight="bold" />
          </button>
        </div>
      </div>

      <ul className="index-card ruled py-[0.55rem] pr-4 pl-10" style={{ "--tilt": "0.4deg" } as React.CSSProperties}>
        {items.map((item) => {
          const done = checked.has(item.id);
          const qty = item.quantity != null ? formatQuantity(item.quantity * factor) : "";
          return (
            <li key={item.id}>
              <label className="flex cursor-pointer items-start gap-3 leading-[1.6rem]">
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggle(item.id)}
                  className="mt-[0.3rem] size-[1rem] shrink-0 cursor-pointer accent-[var(--basil)]"
                />
                <span className={cn("transition-opacity", done && "line-through decoration-stamp decoration-2 opacity-50")}>
                  {qty || item.unit ? (
                    <span className="font-semibold tabular">
                      {qty}
                      {item.unit ? ` ${item.unit}` : ""}{" "}
                    </span>
                  ) : null}
                  {item.name}
                  {item.note ? <span className="text-ink-3">, {item.note}</span> : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {checked.size ? (
        <button type="button" onClick={() => setChecked(new Set())} className="mt-3 text-sm text-ink-3 underline underline-offset-4 hover:text-ink">
          Clear ticks
        </button>
      ) : null}
    </section>
  );
}
