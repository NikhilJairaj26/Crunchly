"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DotsThree, Prohibit } from "@phosphor-icons/react";
import { toast } from "sonner";

import { buttonClass } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm";
import { api, RequestError } from "@/lib/client/api";
import { FollowButton } from "./follow-button";
import { ReportButton } from "./report-button";

type Props = { username: string; userId: string; name: string; isFollowing: boolean; isBlocked: boolean; signedIn: boolean };

export function ProfileActions({ username, userId, name, isFollowing, isBlocked, signedIn }: Props) {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);

  async function toggleBlock() {
    setPending(true);
    try {
      await api(`/users/${username}/block`, { method: isBlocked ? "DELETE" : "PUT" });
      toast(isBlocked ? `Unblocked ${name}` : `Blocked ${name}`);
      setConfirm(false);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "Couldn't update that.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {!isBlocked ? (
        <FollowButton username={username} following={isFollowing} signedIn={signedIn} onChange={() => router.refresh()} />
      ) : null}
      {!isBlocked ? (
        <Link href={`/messages/${username}`} className={buttonClass("outline")}>
          Message
        </Link>
      ) : null}
      {signedIn ? (
        <div className="relative">
          <button type="button" onClick={() => setMenu((m) => !m)} className="flex size-10 items-center justify-center rounded-lg border border-line hover:bg-wash" aria-label="More options" aria-expanded={menu}>
            <DotsThree size={22} weight="bold" />
          </button>
          {menu ? (
            <div className="absolute right-0 z-20 mt-2 flex w-48 flex-col gap-1 rounded-2xl border border-line bg-paper p-2 shadow-[0_12px_32px_-12px_var(--shadow)]" onMouseLeave={() => setMenu(false)}>
              <button type="button" onClick={() => { setMenu(false); setConfirm(true); }} className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-wash">
                <Prohibit size={16} />
                {isBlocked ? "Unblock" : "Block"}
              </button>
              <div className="px-3 py-2">
                <ReportButton targetType="user" targetId={userId} signedIn={signedIn} label="Report profile" />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={isBlocked ? `Unblock ${name}?` : `Block ${name}?`}
        body={isBlocked ? "They'll be able to see your recipes and follow you again." : "They won't see your recipes or be able to follow you, and you won't see theirs. They aren't told."}
        confirmLabel={isBlocked ? "Unblock" : "Block"}
        danger={!isBlocked}
        pending={pending}
        onConfirm={toggleBlock}
      />
    </div>
  );
}
