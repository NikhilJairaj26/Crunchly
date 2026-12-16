"use client";

import { useState } from "react";
import { ShareNetwork } from "@phosphor-icons/react";
import { toast } from "sonner";

import { SendTo, type Sendable } from "@/components/messages/send-to";

type Props = { title: string; path: string; compact?: boolean; /** Signed-in cooks can also send it to someone here. */ send?: Sendable };

export function ShareButton({ title, path, compact, send }: Props) {
  const [open, setOpen] = useState(false);

  async function shareLink() {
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
    <>
      <button
        type="button"
        onClick={() => (send ? setOpen(true) : void shareLink())}
        aria-label={compact ? "Share" : undefined}
        className="inline-flex h-11 items-center gap-1.5 rounded-lg px-2 font-bold hover:bg-wash sm:px-2.5"
      >
        <ShareNetwork size={24} />
        {compact ? null : <span className="sr-only sm:not-sr-only">Share</span>}
      </button>
      {open && send ? (
        <SendTo
          what={send}
          title={title}
          onClose={() => setOpen(false)}
          onShareLink={() => {
            setOpen(false);
            void shareLink();
          }}
        />
      ) : null}
    </>
  );
}
