"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { HandPalm } from "@phosphor-icons/react";
import { toast } from "sonner";

import { api, RequestError } from "@/lib/client/api";
import { cn } from "@/lib/cn";

type Props = { questionId: string; count: number; stuck: boolean; mine?: boolean; tall?: boolean; signedIn: boolean };

/** "Stuck on this too": a hand up, so the questions most people share rise and nobody feels silly asking. */
export function StuckButton({ questionId, count: initial, stuck: initialStuck, mine, tall, signedIn }: Props) {
  const router = useRouter();
  const [state, setState] = useState({ stuck: initialStuck, count: initial });

  async function toggle() {
    if (!signedIn) return router.push(`/login?next=/help/${questionId}`);
    const before = state;
    const stuck = !state.stuck;
    setState({ stuck, count: state.count + (stuck ? 1 : -1) });
    try {
      const r = await api<{ stuckCount: number }>(`/help/${questionId}/stuck`, { method: stuck ? "PUT" : "DELETE" });
      setState({ stuck, count: r.stuckCount });
    } catch (e) {
      setState(before);
      toast.error(e instanceof RequestError ? e.message : "Couldn't do that.");
    }
  }

  const label = mine ? `${state.count} others are stuck on this too` : state.stuck ? `You and others are stuck on this, ${state.count} in all. Undo` : `Stuck on this too. ${state.count} so far`;
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={mine}
      aria-pressed={state.stuck}
      aria-label={label}
      className={cn(
        "relative z-10 shrink-0 rounded-xl font-bold tabular transition-colors",
        tall ? "flex h-[4.6rem] w-16 flex-col items-center justify-center gap-0.5 leading-none" : "inline-flex h-10 items-center gap-1.5 px-3 text-sm",
        state.stuck ? "bg-haldi text-haldi-ink" : tall ? "bg-wash text-ink enabled:hover:bg-wash-2" : "bg-counter text-ink enabled:hover:bg-wash-2",
      )}
    >
      <HandPalm size={tall ? 22 : 18} weight={state.stuck ? "fill" : "regular"} aria-hidden />
      {state.count ? <span className={tall ? "text-lg leading-none" : undefined}>{state.count}</span> : null}
      <span className={tall ? "text-xs leading-none" : undefined}>{tall ? (state.count ? "stuck" : mine ? "asked" : "me too") : mine && !state.count ? "you asked" : "stuck on this too"}</span>
    </button>
  );
}
