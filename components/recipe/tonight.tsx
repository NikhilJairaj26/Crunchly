"use client";

import { useState } from "react";
import { ArrowsClockwise, CaretDown } from "@phosphor-icons/react";

import type { RecipeCard } from "@/lib/types";
import { api } from "@/lib/client/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { MiniRecipe } from "./mini";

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
    <section aria-labelledby="tonight-heading" className="mb-10 overflow-hidden rounded-2xl bg-haldi text-haldi-ink">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6"
      >
        <span className="min-w-0 flex-1">
          <span id="tonight-heading" className="display block text-[1.9rem] leading-none">
            What&apos;s for dinner?
          </span>
          <span className="mt-1 block font-medium">Three questions, three ideas.</span>
        </span>
        <CaretDown size={20} className={cn("shrink-0 transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open ? (
        <div className="px-5 pt-1 pb-6 sm:px-6">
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
                              "flex h-11 cursor-pointer items-center rounded-[0.625rem] px-4 font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#17130f]",
                              on ? "bg-[#17130f] text-white" : "bg-black/10 hover:bg-black/15",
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
              <Button className="mt-6 bg-[#17130f] text-white" onClick={() => load(0)} pending={pending}>
                Show me three
              </Button>
              {failed ? <p className="mt-3 text-sm font-bold">Couldn&apos;t load ideas. Try again.</p> : null}
            </>
          ) : picks.length ? (
            <>
              <ul className="grid grid-cols-3 gap-2 sm:gap-3">
                {picks.map((r) => (
                  <li key={r.id}>
                    <MiniRecipe recipe={r} />
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button className="bg-[#17130f] text-white" onClick={() => load(shuffle + 1)} pending={pending}>
                  <ArrowsClockwise size={18} />
                  Three others
                </Button>
                <Button variant="ghost" className="text-haldi-ink hover:bg-black/10 hover:text-haldi-ink" onClick={() => setPicks(null)}>
                  Change answers
                </Button>
              </div>
            </>
          ) : (
            <div>
              <p className="display text-lg">Nothing fits all three.</p>
              <p className="mt-1 font-medium">Try more time or a bigger budget.</p>
              <Button className="mt-4 bg-[#17130f] text-white" onClick={() => setPicks(null)}>
                Change answers
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
