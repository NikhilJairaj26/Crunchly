"use client";

import { useEffect, useRef, useState } from "react";
import { ChatCircleDots, Microphone, PaperPlaneRight, SpinnerGap, Stop, X } from "@phosphor-icons/react";

import { api, RequestError } from "@/lib/client/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { describeChanges, type AiDraft } from "./draft";
import { transcribeBlob, useRecorder } from "./use-recorder";

type Msg =
  | { from: "you"; text: string }
  | { from: "helper"; text: string; proposal?: { draft: AiDraft; changes: string[]; status: "open" | "applied" | "dismissed" } };

const SUGGESTIONS = ["Make it serve 1", "Add timers to the steps", "Make it vegetarian", "Shorten the steps", "Estimate the cost per plate"];

/**
 * A chat beside the editor. Ask for a change in plain words; the helper proposes an edited
 * recipe, lists what it changed, and nothing is touched until you press Apply.
 */
export function AiHelper({ getDraft, onApply }: { getDraft: () => AiDraft; onApply: (d: AiDraft) => void }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "helper", text: "Tell me what to change and I'll suggest an edit. You decide whether to apply it." },
  ]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const recorder = useRecorder(async (audio) => {
    setPending(true);
    try {
      const words = await transcribeBlob(audio);
      if (words) await send(words);
    } catch (e) {
      setMsgs((m) => [...m, { from: "helper", text: e instanceof Error ? e.message : "Couldn't hear that." }]);
    } finally {
      setPending(false);
    }
  });

  useEffect(() => end.current?.scrollIntoView({ block: "end" }), [msgs, open]);

  async function send(text: string) {
    const instruction = text.trim();
    if (!instruction) return;
    setInput("");
    setMsgs((m) => [...m, { from: "you", text: instruction }]);
    setPending(true);
    try {
      const before = getDraft();
      const after = await api<AiDraft>("/ai/recipe", { method: "POST", json: { draft: before, instruction } });
      const changes = describeChanges(before, after);
      setMsgs((m) => [
        ...m,
        changes.length
          ? { from: "helper", text: after.reply || "Here's what I'd change.", proposal: { draft: after, changes, status: "open" } }
          : { from: "helper", text: after.reply || "I didn't find anything to change for that. Try saying it another way." },
      ]);
    } catch (e) {
      setMsgs((m) => [...m, { from: "helper", text: e instanceof RequestError ? e.message : "Something went wrong. Try again." }]);
    } finally {
      setPending(false);
    }
  }

  function settle(i: number, status: "applied" | "dismissed") {
    setMsgs((m) =>
      m.map((msg, j) => {
        if (j !== i || msg.from !== "helper" || !msg.proposal) return msg;
        if (status === "applied") onApply(msg.proposal.draft);
        return { ...msg, proposal: { ...msg.proposal, status } };
      }),
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-24 z-30 inline-flex items-center gap-2 rounded-full bg-chosen px-5 py-3.5 font-semibold text-chosen-ink shadow-[0_14px_30px_-12px_var(--paper-shadow)] hover:brightness-110 lg:right-8 lg:bottom-8"
      >
        <ChatCircleDots size={22} weight="fill" />
        Recipe helper
      </button>
    );
  }

  const recording = recorder.state === "recording";
  return (
    <aside
      aria-label="Recipe helper"
      className="fixed inset-x-2 bottom-20 z-40 flex max-h-[70dvh] flex-col rounded-2xl bg-paper shadow-[0_0_0_1px_var(--paper-edge),0_30px_60px_-20px_var(--paper-shadow)] sm:inset-x-auto sm:right-6 sm:w-[24rem] lg:bottom-6"
    >
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <p className="display text-lg leading-none">Recipe helper</p>
          <p className="mt-0.5 text-xs text-ink-3">Changes only happen when you press Apply.</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-ink-2 hover:bg-wash" aria-label="Close helper">
          <X size={18} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        <ul className="flex flex-col gap-3">
          {msgs.map((m, i) => (
            <li key={i} className={cn("max-w-[88%]", m.from === "you" ? "self-end" : "self-start")}>
              <div className={cn("rounded-2xl px-3.5 py-2.5 text-[0.95rem] leading-snug", m.from === "you" ? "rounded-br-md bg-accent text-accent-ink" : "rounded-bl-md bg-wash")}>
                {m.text}
              </div>
              {m.from === "helper" && m.proposal ? (
                <div className="mt-2 rounded-xl px-3.5 py-3 shadow-[inset_0_0_0_1px_var(--line)]">
                  <ul className="list-disc pl-4 text-sm text-ink-2">
                    {m.proposal.changes.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  {m.proposal.status === "open" ? (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" onClick={() => settle(i, "applied")}>
                        Apply
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => settle(i, "dismissed")}>
                        No thanks
                      </Button>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs font-semibold text-ink-3">{m.proposal.status === "applied" ? "Applied to your recipe" : "Left as it was"}</p>
                  )}
                </div>
              ) : null}
            </li>
          ))}
          {pending ? (
            <li className="inline-flex items-center gap-2 self-start text-sm text-ink-2">
              <SpinnerGap size={16} className="animate-spin" /> Thinking…
            </li>
          ) : null}
        </ul>
        <div ref={end} />
      </div>

      {msgs.length < 3 ? (
        <div className="scrollbar-none flex gap-2 overflow-x-auto px-4 pb-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} disabled={pending} className="paper-label shrink-0 px-3 pt-1.5 pb-1 text-[0.98rem]">
              {s}
            </button>
          ))}
        </div>
      ) : null}

      <form
        className="flex items-end gap-2 border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <button
          type="button"
          onClick={recording ? recorder.stop : recorder.start}
          disabled={pending}
          className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", recording ? "bg-beet text-paper" : "bg-wash text-ink hover:bg-wash-2")}
          aria-label={recording ? "Stop recording" : "Say it instead"}
        >
          {recording ? <Stop size={18} weight="fill" /> : <Microphone size={18} weight="fill" />}
        </button>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          maxLength={600}
          placeholder={recording ? "Listening…" : "e.g. make it for one person"}
          aria-label="Ask the helper"
          className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-line bg-paper px-3 py-2 text-[0.95rem] outline-none focus:border-accent-text"
        />
        <button type="submit" disabled={pending || !input.trim()} className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-ink disabled:opacity-40" aria-label="Send">
          <PaperPlaneRight size={18} weight="fill" />
        </button>
      </form>
    </aside>
  );
}
