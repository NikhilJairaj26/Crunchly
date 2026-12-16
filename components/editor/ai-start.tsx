"use client";

import { useState } from "react";
import { Microphone, SpinnerGap, Sparkle, Stop } from "@phosphor-icons/react";
import { toast } from "sonner";

import { api, RequestError } from "@/lib/client/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import type { AiDraft } from "./draft";
import { clock, transcribeBlob, useRecorder } from "./use-recorder";

/**
 * The quickest way in: say the recipe out loud (or paste it), and the helper writes the post.
 * Everything lands in the editor below, with guesses marked for checking.
 */
export function AiStart({ onDraft, onSkip }: { onDraft: (d: AiDraft) => void; onSkip: () => void }) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"idle" | "hearing" | "writing">("idle");
  const recorder = useRecorder(async (audio) => {
    setPhase("hearing");
    try {
      const words = await transcribeBlob(audio);
      if (!words) toast("Didn't catch anything. Try again a little closer to the mic.");
      else setText((t) => (t ? `${t}\n${words}` : words));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't hear that.");
    } finally {
      setPhase("idle");
    }
  });

  async function write() {
    setPhase("writing");
    try {
      onDraft(await api<AiDraft>("/ai/recipe", { method: "POST", json: { text } }));
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "The helper couldn't write that. Try again.");
    } finally {
      setPhase("idle");
    }
  }

  const recording = recorder.state === "recording";
  return (
    <section aria-labelledby="ai-start" className="post mb-10 px-5 py-6 sm:px-8 sm:py-7" style={{ "--tilt": "-0.3deg" } as React.CSSProperties}>
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <div className="md:w-64 md:shrink-0">
          <h2 id="ai-start" className="display text-[1.75rem] leading-[1.05]">
            Just tell us how you make it.
          </h2>
          <p className="mt-2 text-[0.95rem] text-ink-2">
            Talk it through like you would to a friend, or paste it from your notes. We&apos;ll turn it into a recipe you can tidy up.
          </p>
          <button type="button" onClick={onSkip} className="mt-3 text-sm text-ink-3 underline underline-offset-4 hover:text-ink">
            I&apos;ll fill it in myself
          </button>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={recording ? recorder.stop : recorder.start}
              disabled={phase !== "idle"}
              aria-pressed={recording}
              className={cn(
                "relative flex size-16 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-50",
                recording ? "bg-beet text-paper" : "bg-accent text-accent-ink hover:brightness-110",
              )}
              aria-label={recording ? "Stop recording" : "Record the recipe"}
            >
              {recording ? <span className="absolute inset-0 animate-ping rounded-full bg-beet/40" aria-hidden /> : null}
              {recording ? <Stop size={26} weight="fill" /> : <Microphone size={28} weight="fill" />}
            </button>
            <div className="text-[0.95rem]" aria-live="polite">
              {recording ? (
                <>
                  <p className="font-semibold tabular">Listening… {clock(recorder.seconds)}</p>
                  <p className="text-ink-2">Tap stop when you&apos;re done.</p>
                </>
              ) : phase === "hearing" ? (
                <p className="inline-flex items-center gap-2 font-semibold">
                  <SpinnerGap size={18} className="animate-spin" /> Writing down what you said…
                </p>
              ) : recorder.state === "denied" ? (
                <p className="text-beet">Your browser blocked the mic. Allow it in the address bar, or type below.</p>
              ) : recorder.state === "unsupported" ? (
                <p className="text-ink-2">This browser can&apos;t record. Type or paste the recipe below.</p>
              ) : (
                <>
                  <p className="font-semibold">Tap to talk</p>
                  <p className="text-ink-2">What it is, what goes in, how you cook it, how long.</p>
                </>
              )}
            </div>
          </div>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            maxLength={12000}
            aria-label="Your recipe, in your own words"
            placeholder="So this is my hostel egg curry. Two eggs, boiled. One onion, one tomato. Heat oil, add jeera, fry the onion till brown, then tomato, half spoon chilli powder…"
            className="font-hand text-[1.12rem] leading-snug"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-3">Works with English, Hinglish and Manglish. Nothing is posted until you press Publish.</span>
            <Button type="button" onClick={write} pending={phase === "writing"} disabled={text.trim().length < 20 || phase !== "idle" || recording}>
              <Sparkle size={18} weight="fill" />
              Write my recipe
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
