"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BookmarkSimple, Heart } from "@phosphor-icons/react";
import { toast } from "sonner";

import { api, RequestError } from "@/lib/client/api";
import { compactCount } from "@/lib/format";
import { cn } from "@/lib/cn";

type Common = { recipeId: string; signedIn: boolean; size?: "sm" | "md"; className?: string };

function useRequireSignIn(signedIn: boolean) {
  const router = useRouter();
  return () => {
    if (signedIn) return true;
    router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    return false;
  };
}

export function LikeButton({ recipeId, liked: initialLiked, count: initialCount, signedIn, size = "md", className }: Common & { liked: boolean; count: number }) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [bump, setBump] = useState(0);
  const [, start] = useTransition();
  const requireSignIn = useRequireSignIn(signedIn);

  function toggle() {
    if (!requireSignIn()) return;
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    if (next) setBump((b) => b + 1);
    start(async () => {
      try {
        const res = await api<{ likeCount: number }>(`/recipes/${recipeId}/like`, { method: next ? "PUT" : "DELETE" });
        setCount(res.likeCount);
      } catch (e) {
        setLiked(!next);
        setCount((c) => c + (next ? -1 : 1));
        toast.error(e instanceof RequestError ? e.message : "Couldn't update that.");
      }
    });
  }

  const icon = size === "sm" ? 20 : 24;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold tabular transition-colors",
        size === "sm" ? "h-8 px-2 text-sm" : "h-10 px-3",
        liked ? "text-beet" : "text-ink-2 hover:text-ink",
        className,
      )}
    >
      <Heart key={bump} size={icon} weight={liked ? "fill" : "regular"} className={bump ? "animate-stamp" : undefined} />
      <span>{compactCount(count)}</span>
    </button>
  );
}

export function SaveButton({ recipeId, saved: initialSaved, signedIn, size = "md", withLabel, className }: Common & { saved: boolean; withLabel?: boolean }) {
  const [saved, setSaved] = useState(initialSaved);
  const [, start] = useTransition();
  const requireSignIn = useRequireSignIn(signedIn);

  function toggle() {
    if (!requireSignIn()) return;
    const next = !saved;
    setSaved(next);
    start(async () => {
      try {
        await api(`/recipes/${recipeId}/save`, { method: next ? "PUT" : "DELETE" });
        if (next) toast("Saved to your recipes");
      } catch (e) {
        setSaved(!next);
        toast.error(e instanceof RequestError ? e.message : "Couldn't update that.");
      }
    });
  }

  const icon = size === "sm" ? 20 : 24;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? "Remove from saved" : "Save recipe"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold transition-colors",
        size === "sm" ? "h-8 px-2 text-sm" : "h-10 px-3",
        saved ? "text-basil" : "text-ink-2 hover:text-ink",
        className,
      )}
    >
      <BookmarkSimple size={icon} weight={saved ? "fill" : "regular"} />
      {withLabel ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
