"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import type { Kitchen, UserSummary } from "@/lib/types";
import { api } from "@/lib/client/api";
import { Button } from "@/components/ui/button";
import { DietPicker, GearPicker } from "@/components/settings/kitchen-picker";
import { UserRow } from "@/components/user/user-row";
import { Logo } from "@/components/shell/logo";
import { cn } from "@/lib/cn";

const STEPS = ["Kitchen", "Food", "Cooks"] as const;

/** Three short steps after signing up: what you cook with, what you eat, who to follow. */
export function Welcome({ name, kitchen, cooks, next }: { name: string; kitchen: Kitchen; cooks: UserSummary[]; next: string }) {
  const [step, setStep] = useState(0);
  const [gear, setGear] = useState(kitchen.gear);
  const [diet, setDiet] = useState(kitchen.diet);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function finish(skip = false) {
    setPending(true);
    try {
      await api("/me/kitchen", { method: "PUT", json: { gear: skip ? kitchen.gear : gear, diet: skip ? kitchen.diet : diet, onboarded: true } });
      router.push(next);
      router.refresh();
    } catch {
      toast.error("Couldn't save that. Check your connection and try again.");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pt-6 pb-10 sm:px-6">
      <header className="mb-10 flex items-center justify-between">
        <Logo />
        <button type="button" onClick={() => finish(true)} className="text-sm text-ink-2 underline underline-offset-4 hover:text-ink" disabled={pending}>
          Skip for now
        </button>
      </header>

      <ol className="mb-8 flex items-center gap-3" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-3" aria-current={i === step ? "step" : undefined}>
            <span
              className={cn(
                "font-hand flex size-8 items-center justify-center rounded-full text-[1.05rem] leading-none transition-colors",
                i < step ? "bg-accent text-accent-ink" : i === step ? "bg-chosen text-chosen-ink" : "bg-wash text-ink-3",
              )}
            >
              {i + 1}
            </span>
            <span className={cn("text-sm", i === step ? "font-semibold text-ink" : "text-ink-3")}>{s}</span>
            {i < STEPS.length - 1 ? <span className="h-px w-6 bg-line sm:w-10" aria-hidden /> : null}
          </li>
        ))}
      </ol>

      <div className="post flex-1 px-5 py-7 sm:px-9 sm:py-9" style={{ "--tilt": "0deg" } as React.CSSProperties}>
        {step === 0 ? (
          <>
            <p className="font-hand text-[1.25rem] text-beet">Hi {name}.</p>
            <h1 className="display mt-1 text-[2.1rem] leading-[1.05] text-balance">What do you cook with?</h1>
            <p className="mt-2 mb-7 text-ink-2">Tick what you&apos;ve got. We&apos;ll hide recipes that need an oven if you don&apos;t have one.</p>
            <GearPicker value={gear} onChange={setGear} />
          </>
        ) : step === 1 ? (
          <>
            <h1 className="display text-[2.1rem] leading-[1.05] text-balance">What do you eat?</h1>
            <p className="mt-2 mb-7 text-ink-2">Your feed, fridge and tonight&apos;s picks will stick to it. Change it any time in Settings.</p>
            <DietPicker value={diet} onChange={setDiet} />
          </>
        ) : (
          <>
            <h1 className="display text-[2.1rem] leading-[1.05] text-balance">Follow a few cooks</h1>
            <p className="mt-2 mb-7 text-ink-2">Their recipes show up in your Following tab. These are people cooking for one or two.</p>
            {cooks.length ? (
              <ul className="flex flex-col gap-4">
                {cooks.map((c) => (
                  <li key={c.id}>
                    <UserRow user={c} signedIn />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-hand text-[1.15rem] text-ink-2">You&apos;re early. Once people post, they&apos;ll show up here.</p>
            )}
          </>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={pending}>
            Back
          </Button>
        ) : (
          <span />
        )}
        {step < STEPS.length - 1 ? (
          <Button size="lg" onClick={() => setStep((s) => s + 1)}>
            Next
          </Button>
        ) : (
          <Button size="lg" onClick={() => finish()} pending={pending}>
            {next === "/fridge" ? "Open my fridge" : "All set"}
          </Button>
        )}
      </div>
    </div>
  );
}
