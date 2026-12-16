"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useState, useTransition } from "react";
import { BookmarkSimple } from "@phosphor-icons/react";
import { toast } from "sonner";

import { api, RequestError } from "@/lib/client/api";
import { compactCount } from "@/lib/format";
import { cn } from "@/lib/cn";
import { StampIcon, TastedStamp } from "./stamp";
import { SaveMenu } from "./save-menu";

type LikeState = { liked: boolean; count: number; justLiked: boolean; toggle: () => void };

const LikeContext = createContext<LikeState | null>(null);

function useRequireSignIn(signedIn: boolean) {
  const router = useRouter();
  return () => {
    if (signedIn) return true;
    router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    return false;
  };
}

/**
 * Holds one recipe's like ("tasted") state so the button and the stamp on the card stay in sync.
 */
export function LikeProvider({
  recipeId,
  liked: initialLiked,
  count: initialCount,
  signedIn,
  children,
}: {
  recipeId: string;
  liked: boolean;
  count: number;
  signedIn: boolean;
  children: React.ReactNode;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [justLiked, setJustLiked] = useState(false);
  const [, start] = useTransition();
  const requireSignIn = useRequireSignIn(signedIn);

  function toggle() {
    if (!requireSignIn()) return;
    const next = !liked;
    setLiked(next);
    setJustLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    start(async () => {
      try {
        const res = await api<{ likeCount: number }>(`/recipes/${recipeId}/like`, { method: next ? "PUT" : "DELETE" });
        setCount(res.likeCount);
      } catch (e) {
        setLiked(!next);
        setJustLiked(false);
        setCount((c) => c + (next ? -1 : 1));
        toast.error(e instanceof RequestError ? e.message : "Couldn't update that.");
      }
    });
  }

  return <LikeContext value={{ liked, count, justLiked, toggle }}>{children}</LikeContext>;
}

function useLikeState() {
  const ctx = use(LikeContext);
  if (!ctx) throw new Error("Wrap in <LikeProvider>");
  return ctx;
}

/** The "Tasted" button. Pressing it stamps the card. */
export function LikeButton({ size = "md", className }: { size?: "sm" | "md"; className?: string }) {
  const { liked, count, toggle } = useLikeState();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? `Tasted. ${count} cooks tasted this. Undo` : `Mark as tasted. ${count} cooks tasted this`}
      title={liked ? "You tasted this" : "Tasted it? Stamp it"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg font-semibold tabular transition-colors",
        size === "sm" ? "h-8 px-2 text-sm" : "h-10 px-3",
        liked ? "text-stamp" : "text-ink-2 hover:text-ink",
        className,
      )}
    >
      <StampIcon filled={liked} className={size === "sm" ? "text-[0.95rem]" : "text-[1.15rem]"} />
      <span>{compactCount(count)}</span>
      {size === "md" ? <span className="sr-only sm:not-sr-only">{liked ? "Tasted" : "Tasted it?"}</span> : null}
    </button>
  );
}

/** The ink stamp shown on a card once you've tasted it. */
export function CardStamp({ className }: { className?: string }) {
  const { liked, justLiked } = useLikeState();
  if (!liked) return null;
  return (
    <TastedStamp
      animate={justLiked}
      className={cn("pointer-events-none absolute z-10 w-24 -rotate-12 drop-shadow-[0_0_0.5px_var(--card-stock)]", className)}
    />
  );
}

export function SaveButton({ recipeId, saved: initialSaved, signedIn, size = "md", withLabel, className }: { recipeId: string; saved: boolean; signedIn: boolean; size?: "sm" | "md"; withLabel?: boolean; className?: string }) {
  const [saved, setSaved] = useState(initialSaved);
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const requireSignIn = useRequireSignIn(signedIn);

  function click() {
    if (!requireSignIn()) return;
    if (saved) {
      setOpen((o) => !o);
      return;
    }
    // First tap saves straight away, then offers shelves.
    setSaved(true);
    setOpen(true);
    start(async () => {
      try {
        await api(`/recipes/${recipeId}/save`, { method: "PUT" });
      } catch (e) {
        setSaved(false);
        setOpen(false);
        toast.error(e instanceof RequestError ? e.message : "Couldn't save that.");
      }
    });
  }

  const icon = size === "sm" ? 20 : 24;
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={click}
        aria-pressed={saved}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={withLabel ? undefined : saved ? "Saved. Choose collections" : "Save to your recipe box"}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg font-semibold transition-colors",
          size === "sm" ? "h-8 px-2 text-sm" : "h-10 px-3",
          saved ? "text-accent-text" : "text-ink-2 hover:text-ink",
          className,
        )}
      >
        <BookmarkSimple size={icon} weight={saved ? "fill" : "regular"} />
        {withLabel ? <span>{saved ? "Saved" : "Save"}</span> : null}
      </button>
      {open ? (
        <SaveMenu
          recipeId={recipeId}
          onClose={() => setOpen(false)}
          onRemoved={() => {
            setSaved(false);
            setOpen(false);
          }}
        />
      ) : null}
    </span>
  );
}
