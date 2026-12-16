"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import type { Comment } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { api, RequestError } from "@/lib/client/api";
import { timeAgo } from "@/lib/format";

type Props = { recipeId: string; initial: Comment[]; signedIn: boolean; nextPath: string };

export function Comments({ recipeId, initial, signedIn, nextPath }: Props) {
  const [items, setItems] = useState(initial);
  const total = items.reduce((n, c) => n + (c.deleted ? 0 : 1) + c.replies.filter((r) => !r.deleted).length, 0);

  async function reload() {
    const res = await api<{ items: Comment[] }>(`/recipes/${recipeId}/comments`);
    setItems(res.items);
  }

  return (
    <section id="comments" aria-labelledby="comments-heading" className="scroll-mt-20">
      <h2 id="comments-heading" className="display mb-5 text-2xl">
        {total ? `${total} ${total === 1 ? "note" : "notes"} from cooks` : "Notes from cooks"}
      </h2>

      {signedIn ? (
        <CommentForm recipeId={recipeId} onPosted={reload} placeholder="Made it? Changed something? Leave the cook a note." />
      ) : (
        <p className="rounded-2xl bg-wash px-4 py-3 text-ink-2">
          <Link href={`/login?next=${encodeURIComponent(nextPath)}`} className="font-semibold text-ink underline underline-offset-4">
            Log in
          </Link>{" "}
          to leave the cook a note.
        </p>
      )}

      {items.length ? (
        <ul className="mt-8 flex flex-col gap-7">
          {items.map((c) => (
            <li key={c.id}>
              <CommentItem comment={c} recipeId={recipeId} signedIn={signedIn} onChange={reload} />
              {c.replies.length ? (
                <ul className="mt-5 ml-5 flex flex-col gap-5 border-l-2 border-line pl-5">
                  {c.replies.map((r) => (
                    <li key={r.id}>
                      <CommentItem comment={r} recipeId={recipeId} signedIn={signedIn} onChange={reload} isReply />
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-hand mt-6 text-lg text-ink-3">No notes yet. Be the first to say how it went.</p>
      )}
    </section>
  );
}

function CommentItem({
  comment,
  recipeId,
  signedIn,
  onChange,
  isReply,
}: {
  comment: Comment;
  recipeId: string;
  signedIn: boolean;
  onChange: () => Promise<void>;
  isReply?: boolean;
}) {
  const [replying, setReplying] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!confirm("Take down this note?")) return;
    setBusy(true);
    try {
      await api(`/comments/${comment.id}`, { method: "DELETE" });
      await onChange();
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "Couldn't take down the note.");
    } finally {
      setBusy(false);
    }
  }

  if (comment.deleted) {
    return <p className="text-sm text-ink-3 italic">This note was taken down.</p>;
  }

  return (
    <article className="flex gap-3">
      <Link href={`/u/${comment.author.username}`} className="shrink-0">
        <Avatar name={comment.author.name} username={comment.author.username} image={comment.author.image} size={isReply ? 30 : 36} />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <Link href={`/u/${comment.author.username}`} className="font-semibold hover:underline">
            {comment.author.name}
          </Link>{" "}
          <time dateTime={comment.createdAt} className="text-ink-3">
            {timeAgo(comment.createdAt)}
          </time>
        </p>
        <p className="font-hand mt-0.5 text-[1.2rem] leading-snug break-words whitespace-pre-line">{comment.body}</p>
        <div className="mt-1.5 flex gap-4 text-sm font-semibold text-ink-3">
          {!isReply && signedIn ? (
            <button type="button" onClick={() => setReplying((r) => !r)} className="hover:text-ink">
              Reply
            </button>
          ) : null}
          {comment.canDelete ? (
            <button type="button" onClick={remove} disabled={busy} className="hover:text-beet">
              Delete
            </button>
          ) : null}
        </div>
        {replying ? (
          <div className="mt-3">
            <CommentForm
              recipeId={recipeId}
              parentId={comment.id}
              autoFocus
              placeholder={`Reply to ${comment.author.name}`}
              onPosted={async () => {
                setReplying(false);
                await onChange();
              }}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}

function CommentForm({
  recipeId,
  parentId,
  placeholder,
  autoFocus,
  onPosted,
}: {
  recipeId: string;
  parentId?: string;
  placeholder: string;
  autoFocus?: boolean;
  onPosted: () => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setPending(true);
    try {
      await api(`/recipes/${recipeId}/comments`, { method: "POST", json: { body, parentId: parentId ?? null } });
      setBody("");
      await onPosted();
    } catch (err) {
      toast.error(err instanceof RequestError ? err.message : "Couldn't post that.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        maxLength={1000}
        rows={parentId ? 2 : 3}
        autoFocus={autoFocus}
        aria-label={placeholder}
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm" pending={pending} disabled={!body.trim()}>
          {parentId ? "Reply" : "Pin note"}
        </Button>
      </div>
    </form>
  );
}
