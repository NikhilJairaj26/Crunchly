"use client";

import { useEffect, useRef, useState } from "react";
import { Check, LinkSimple, MagnifyingGlass, X } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, RequestError } from "@/lib/client/api";
import { chatsChanged } from "@/lib/client/chats";
import type { UserSummary } from "@/lib/types";

export type Sendable = { recipeId: string } | { questionId: string } | { commentId: string };

/** "Send to...": pick the cooks, add a line if you like. Mount it when it opens. */
export function SendTo({ what, title, onClose, onShareLink }: { what: Sendable; title: string; onClose: () => void; onShareLink?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [people, setPeople] = useState<UserSummary[] | null>(null);
  const [words, setWords] = useState("");
  const [sent, setSent] = useState<Record<string, "sending" | "sent">>({});

  useEffect(() => dialog.current?.showModal(), []);

  useEffect(() => {
    let live = true;
    const id = setTimeout(
      async () => {
        const r = await api<{ items: UserSummary[] }>(`/me/people?q=${encodeURIComponent(q.trim())}`).catch(() => ({ items: [] }));
        if (live) setPeople(r.items);
      },
      q ? 250 : 0,
    );
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [q]);

  async function send(u: UserSummary) {
    setSent((s) => ({ ...s, [u.id]: "sending" }));
    try {
      await api(`/messages/${u.username}`, { method: "POST", json: { ...what, body: words.trim() || null } });
      setSent((s) => ({ ...s, [u.id]: "sent" }));
      chatsChanged();
    } catch (e) {
      setSent((s) => Object.fromEntries(Object.entries(s).filter(([id]) => id !== u.id)));
      toast.error(e instanceof RequestError ? e.message : "That didn't send. Try again.");
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-labelledby="send-to-title"
      className="m-auto w-[min(26rem,calc(100vw-1.5rem))] rounded-2xl bg-paper p-0 text-ink backdrop:bg-black/50 max-sm:mb-3"
    >
      <div className="flex max-h-[min(36rem,80dvh)] flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 id="send-to-title" className="display text-2xl leading-tight">
            Send {title}
          </h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="-mt-1.5 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-wash">
            <X size={20} />
          </button>
        </div>
        <label className="relative mt-3 block">
          <span className="sr-only">Find a cook</span>
          <MagnifyingGlass size={19} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a cook" maxLength={60} className="h-11 w-full rounded-xl bg-wash pr-4 pl-10 outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-ink" />
        </label>
        <ul className="-mx-2 my-3 min-h-32 flex-1 overflow-y-auto">
          {!people ? (
            [0, 1, 2].map((i) => (
              <li key={i} className="px-2 py-2">
                <Skeleton className="h-10" />
              </li>
            ))
          ) : people.length ? (
            people.map((u) => (
              <li key={u.id} className="flex items-center gap-3 px-2 py-1.5">
                <Avatar name={u.name} username={u.username} image={u.image} size={42} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate font-bold">{u.name}</span>
                  <span className="block truncate text-sm text-ink-2">@{u.username}</span>
                </span>
                {sent[u.id] === "sent" ? (
                  <span className="inline-flex h-9 items-center gap-1 px-3 font-bold text-basil">
                    <Check size={18} weight="bold" aria-hidden /> Sent
                  </span>
                ) : (
                  <Button size="sm" pending={sent[u.id] === "sending"} onClick={() => send(u)} aria-label={`Send to ${u.name}`}>
                    Send
                  </Button>
                )}
              </li>
            ))
          ) : (
            <li className="px-2 py-6 text-center text-ink-2">{q ? "Nobody by that name." : "Follow a few cooks and they'll be here. Or search for one."}</li>
          )}
        </ul>
        <input value={words} onChange={(e) => setWords(e.target.value)} aria-label="Add a line" placeholder="Add a line, if you like" maxLength={500} className="h-11 w-full rounded-xl bg-wash px-4 outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-ink" />
        {onShareLink ? (
          <button type="button" onClick={onShareLink} className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-xl font-bold hover:bg-wash">
            <LinkSimple size={20} /> Share the link instead
          </button>
        ) : null}
      </div>
    </dialog>
  );
}
