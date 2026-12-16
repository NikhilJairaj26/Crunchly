"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm";
import type { AdminAction, AdminTarget } from "@/lib/admin-types";
import { adminApi, RequestError } from "@/lib/client/api";

type Wording = { label: string; done: string; danger?: boolean; sure?: string };

const WORDS: Record<AdminAction, Wording> = {
  dismiss: { label: "Dismiss", done: "Dismissed" },
  hide: { label: "Hide", done: "Hidden. You can show it again from Content" },
  unhide: { label: "Show again", done: "Back on the site" },
  delete: { label: "Delete", done: "Deleted", danger: true, sure: "This can't be undone. Hide it instead if you might want it back." },
  ban: { label: "Ban", done: "Banned and logged out", danger: true, sure: "They're logged out everywhere and can't log in or post. What they've already posted stays up unless you hide it." },
  unban: { label: "Unban", done: "They can log in again" },
  feature: { label: "Feature", done: "It's at the top of the feed" },
  unfeature: { label: "Stop featuring", done: "Off the top of the feed" },
  make_admin: { label: "Make admin", done: "They're an admin now", sure: "They'll be able to do everything you can here, including removing you." },
  remove_admin: { label: "Remove admin", done: "No longer an admin", sure: "They lose the admin panel straight away." },
  reset_onboarding: { label: "Reset onboarding", done: "They'll see the welcome steps again" },
};

/** One admin action as a button. Anything that's hard to take back asks first. */
export function Act({ action, target, about, label }: { action: AdminAction; target: AdminTarget; about?: AdminTarget; label?: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const w = WORDS[action];
  const text = label ?? w.label;

  async function go() {
    setPending(true);
    try {
      await adminApi("/actions", { method: "POST", json: { action, target, about } });
      toast(w.done);
      setAsking(false);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "That didn't work. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button size="sm" variant="outline" className={w.danger ? "text-beet" : undefined} pending={pending && !w.sure} onClick={() => (w.sure ? setAsking(true) : void go())}>
        {text}
      </Button>
      {w.sure ? <ConfirmDialog open={asking} onClose={() => setAsking(false)} title={`${text}?`} body={w.sure} confirmLabel={text} danger={Boolean(w.danger)} pending={pending} onConfirm={go} /> : null}
    </>
  );
}
