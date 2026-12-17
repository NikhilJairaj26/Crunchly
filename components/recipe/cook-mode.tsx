"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, CaretLeft, CaretRight, ListBullets, Pause, Play, Question, X } from "@phosphor-icons/react";

import type { RecipeDetail } from "@/lib/types";
import { formatQuantity } from "@/lib/format";
import { cn } from "@/lib/cn";

/** Keeps the screen on while cooking, where the browser supports it. */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const request = async () => {
      try {
        lock = await navigator.wakeLock?.request("screen");
      } catch {
        /* not allowed (battery saver, iframe) */
      }
    };
    request();
    const onVisible = () => document.visibilityState === "visible" && request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      lock?.release().catch(() => {});
    };
  }, []);
}

function StepTimer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    ref.current = window.setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setRunning(false);
          navigator.vibrate?.([300, 150, 300]);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => {
      if (ref.current) clearInterval(ref.current);
    };
  }, [running]);

  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <button
      type="button"
      onClick={() => (left === 0 ? setLeft(minutes * 60) : setRunning((r) => !r))}
      className={cn(
        "inline-flex items-center gap-3 rounded-xl px-5 py-3 text-xl font-semibold tabular transition-colors",
        left === 0 ? "bg-beet text-paper" : running ? "bg-accent text-accent-ink" : "bg-wash text-ink",
      )}
      aria-label={running ? "Pause timer" : left === 0 ? "Reset timer" : "Start timer"}
    >
      {running ? <Pause size={22} weight="fill" /> : <Play size={22} weight="fill" />}
      {left === 0 ? "Done" : `${mm}:${ss}`}
    </button>
  );
}

export function CookMode({ recipe }: { recipe: RecipeDetail }) {
  const [index, setIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const touchX = useRef<number | null>(null);
  const total = recipe.steps.length;
  const step = recipe.steps[index];
  useWakeLock();

  const go = useCallback((delta: number) => setIndex((i) => Math.min(total - 1, Math.max(0, i + delta))), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        go(1);
      }
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const isLast = index === total - 1;

  return (
    <div
      className="flex min-h-dvh flex-col"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <header className="flex items-center justify-between gap-2 px-4 py-3 sm:px-8">
        <Link href={`/r/${recipe.slug}`} className="inline-flex min-w-0 items-center gap-2 rounded-xl px-2 py-1.5 text-ink-2 hover:bg-wash hover:text-ink">
          <ArrowLeft size={20} className="shrink-0" />
          <span className="truncate font-semibold">{recipe.title}</span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/help?recipe=${recipe.id}`}
            className="hidden items-center gap-2 rounded-xl px-3 py-2 font-semibold text-ink-2 hover:bg-wash hover:text-ink sm:inline-flex"
          >
            <Question size={20} />
            Stuck?
          </Link>
          <button
            type="button"
            onClick={() => setShowIngredients(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-wash px-4 py-2 font-semibold"
          >
            <ListBullets size={20} />
            Ingredients
          </button>
        </div>
      </header>

      {/* Progress: one segment per step */}
      <div className="flex gap-1 px-4 sm:px-8" aria-hidden>
        {recipe.steps.map((s, i) => (
          <span key={s.id} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= index ? "bg-accent" : "bg-wash-2")} />
        ))}
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-10 sm:px-10">
        <p className="text-lg font-semibold text-accent-text" aria-live="polite">
          Step {index + 1} of {total}
        </p>
        <p key={step.id} className="mt-4 text-[1.85rem] leading-[1.25] font-semibold tracking-[-0.01em] text-pretty sm:text-[2.4rem] [animation:rise_280ms_ease-out]">
          {step.body}
        </p>
        {step.timerMinutes ? (
          <div className="mt-8">
            <StepTimer key={step.id} minutes={step.timerMinutes} />
          </div>
        ) : null}
        <Link href={`/help?recipe=${recipe.id}`} className="mt-10 inline-flex items-center gap-2 self-start text-ink-2 underline underline-offset-4 hover:text-ink sm:hidden">
          <Question size={18} /> Stuck on this step? Ask the kitchen
        </Link>
      </main>

      <footer className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-line bg-counter px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="inline-flex h-14 items-center gap-2 rounded-xl px-5 text-lg font-semibold text-ink-2 hover:bg-wash disabled:opacity-30"
        >
          <CaretLeft size={22} weight="bold" />
          Back
        </button>
        {isLast ? (
          <Link href={`/r/${recipe.slug}#comments`} className="inline-flex h-14 items-center rounded-xl bg-accent px-7 text-lg font-semibold text-accent-ink">
            Done. Leave a note
          </Link>
        ) : (
          <button type="button" onClick={() => go(1)} className="inline-flex h-14 items-center gap-2 rounded-xl bg-accent px-7 text-lg font-semibold text-accent-ink">
            Next step
            <CaretRight size={22} weight="bold" />
          </button>
        )}
      </footer>

      {showIngredients ? (
        <div className="fixed inset-0 z-40 flex justify-end bg-ink/40" onClick={() => setShowIngredients(false)} role="presentation">
          <aside
            role="dialog"
            aria-label="Ingredients"
            className="h-full w-[min(26rem,100vw)] overflow-y-auto bg-paper p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="display text-2xl">Ingredients</h2>
              <button type="button" onClick={() => setShowIngredients(false)} className="rounded-xl p-2 hover:bg-wash" aria-label="Close" autoFocus>
                <X size={22} />
              </button>
            </div>
            <p className="mb-3 text-sm text-ink-3">For {recipe.servings} servings</p>
            <ul className="divide-y divide-line">
              {recipe.ingredients.map((i) => (
                <li key={i.id} className="py-2.5 text-lg">
                  <span className="font-semibold tabular">
                    {formatQuantity(i.quantity)}
                    {i.unit ? ` ${i.unit}` : ""}{" "}
                  </span>
                  {i.name}
                  {i.note ? <span className="text-ink-3">, {i.note}</span> : null}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
