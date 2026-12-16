"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowsClockwise, CaretDown } from "@phosphor-icons/react";

import type { RecipeCard } from "@/lib/types";
import { api } from "@/lib/client/api";
import { formatMinutes } from "@/lib/format";
import { rupees } from "@/lib/kitchen";
import { tiltFor } from "@/lib/tilt";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { RecipeCover } from "./cover";

type Answer = { minutes: string; effort: string; budget: string };

const QUESTIONS: { key: keyof Answer; q: string; options: [string, string][] }[] = [
  { key: "minutes", q: "How long have you got?", options: [["15", "15 minutes"], ["30", "Half an hour"], ["60", "An hour"], ["any", "No rush"]] },
  { key: "effort", q: "How much effort?", options: [["lazy", "Barely any"], ["some", "A little"], ["any", "I'm up for it"]] },
  { key: "budget", q: "Spending?", options: [["50", "Under ₹50"], ["100", "Under ₹100"], ["any", "Doesn't matter"]] },
];

/** "What's for dinner?": three taps, three recipes, and a button for three different ones. */
export function Tonight() {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<Answer>({ minutes: "30", effort: "some", budget: "any" });
  const [picks, setPicks] = useState<RecipeCard[] | null>(null);
  const [shuffle, setShuffle] = useState(0);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function load(nextShuffle: number) {
    setPending(true);
    setFailed(false);
    try {
      const qs = new URLSearchParams({ ...answer, shuffle: String(nextShuffle) });
      const r = await api<{ items: RecipeCard[] }>(`/tonight?${qs}`);
      setPicks(r.items);
      setShuffle(nextShuffle);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="tonight-heading" className="post mb-10 overflow-hidden" style={{ "--tilt": "-0.4deg" } as React.CSSProperties}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6"
      >
        <span className="min-w-0 flex-1">
          <span id="tonight-heading" className="display block text-[1.45rem] leading-tight">
            What&apos;s for dinner?
          </span>
          <span className="font-hand block text-[1.05rem] text-ink-2">Answer three things, get three ideas.</span>
        </span>
        <CaretDown size={20} className={cn("shrink-0 text-ink-2 transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open ? (
        <div className="perforated px-5 pt-5 pb-6 sm:px-6">
          {picks === null ? (
            <>
              <div className="flex flex-col gap-5">
                {QUESTIONS.map((q) => (
                  <fieldset key={q.key}>
                    <legend className="mb-2.5 text-[0.95rem] font-semibold">{q.q}</legend>
                    <div className="flex flex-wrap gap-2">
                      {q.options.map(([value, label]) => {
                        const on = answer[q.key] === value;
                        return (
                          <label
                            key={value}
                            className={cn(
                              "font-hand cursor-pointer px-3.5 pt-1.5 pb-1 text-[1.05rem] leading-none transition-transform odd:-rotate-1 even:rotate-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-text",
                              on ? "tape text-ink" : "paper-label hover:-translate-y-px",
                            )}
                          >
                            <input
                              type="radio"
                              name={`tonight-${q.key}`}
                              className="sr-only"
                              checked={on}
                              onChange={() => setAnswer((a) => ({ ...a, [q.key]: value }))}
                            />
                            {label}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
              <Button className="mt-6" onClick={() => load(0)} pending={pending}>
                Show me three
              </Button>
              {failed ? <p className="mt-3 text-sm text-beet">Couldn&apos;t load ideas. Try again.</p> : null}
            </>
          ) : picks.length ? (
            <>
              <ul className="grid grid-cols-3 gap-3 sm:gap-4">
                {picks.map((r) => (
                  <li key={r.id}>
                    <Link href={`/r/${r.slug}`} className="post group block p-1.5 pb-2.5" style={{ "--tilt": tiltFor(r.slug, 2) } as React.CSSProperties}>
                      <RecipeCover slug={r.slug} title={r.title} coverUrl={r.coverUrl} sizes="12rem" className="aspect-square rounded-[2px]" />
                      <p className="display mt-2 px-0.5 text-[0.98rem] leading-[1.1rem] text-balance group-hover:underline">{r.title}</p>
                      <p className="mt-0.5 px-0.5 text-xs text-ink-3">
                        {[formatMinutes(r.totalMinutes), r.costPerServing ? rupees(r.costPerServing) : null].filter(Boolean).join(", ")}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => load(shuffle + 1)} pending={pending}>
                  <ArrowsClockwise size={18} />
                  Three others
                </Button>
                <Button variant="ghost" onClick={() => setPicks(null)}>
                  Change answers
                </Button>
              </div>
            </>
          ) : (
            <div>
              <p className="display text-lg">Nothing fits all three.</p>
              <p className="mt-1 text-ink-2">Try more time or a bigger budget.</p>
              <Button variant="outline" className="mt-4" onClick={() => setPicks(null)}>
                Change answers
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
