"use client";

import { ShareNetwork } from "@phosphor-icons/react";
import { toast } from "sonner";

export function ShareButton({ title, path, compact }: { title: string; path: string; compact?: boolean }) {
  async function share() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* closed the sheet */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    toast("Link copied");
  }
  return (
    <button type="button" onClick={share}
      aria-label={compact ? "Share" : undefined}
      className="inline-flex h-11 items-center gap-1.5 rounded-lg px-2 font-bold hover:bg-wash sm:px-2.5"
    >
      <ShareNetwork size={24} />
      {compact ? null : <span className="sr-only sm:not-sr-only">Share</span>}
    </button>
  );
}
