"use client";

import { useState } from "react";
import { Flag } from "@phosphor-icons/react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/ui/confirm";
import { Textarea } from "@/components/ui/field";
import { api, RequestError } from "@/lib/client/api";

type Props = { targetType: "recipe" | "comment" | "user" | "question" | "answer" | "conversation"; targetId: string; signedIn: boolean; label?: string };

const CALLED = { recipe: "recipe", comment: "note", user: "cook", question: "question", answer: "answer", conversation: "chat" };

export function ReportButton({ targetType, targetId, signedIn, label = "Report" }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);

  async function send() {
    if (reason.trim().length < 3) {
      toast.error("Say a few words about what's wrong.");
      return;
    }
    setPending(true);
    try {
      await api("/reports", { method: "POST", json: { targetType, targetId, reason } });
      toast("Thanks. We'll take a look.");
      setOpen(false);
      setReason("");
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "Couldn't send the report.");
    } finally {
      setPending(false);
    }
  }

  if (!signedIn) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label ? undefined : "Report"}
        className="inline-flex items-center gap-1.5 rounded-lg p-1.5 text-sm text-ink-3 hover:text-ink"
      >
        <Flag size={16} />
        {label}
      </button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Report this ${CALLED[targetType]}`}
        body="Tell us what's wrong. Reports are private."
        confirmLabel="Send report"
        danger={false}
        pending={pending}
        onConfirm={send}
      >
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} className="mt-4" aria-label="What's wrong" placeholder="Spam, stolen recipe, harassment…" />
      </ConfirmDialog>
    </>
  );
}
