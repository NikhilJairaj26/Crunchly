"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CookingPot } from "@phosphor-icons/react";
import { toast } from "sonner";

import type { Comment, UserSummary } from "@/lib/types";
import { ImagePicker } from "@/components/editor/image-picker";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { api, RequestError } from "@/lib/client/api";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import { SendTo } from "@/components/messages/send-to";
import { MadeItTag } from "./made-it-tag";

type Props = {
  recipeId: string;
  authorFirstName: string;
  initial: Comment[];
  madeBy: { cooks: UserSummary[]; total: number };
  viewerId: string | null;
  uploadsEnabled: boolean;
  nextPath: string;
};

/** The recipe's one conversation: who has made it, a box to leave a note, and every note with its replies. */
export function Comments({ recipeId, authorFirstName, initial, madeBy, viewerId, uploadsEnabled, nextPath }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [made, setMade] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const total = items.reduce((n, c) => n + (c.deleted ? 0 : 1) + c.replies.filter((r) => !r.deleted).length, 0);

  async function reload() {
    const res = await api<{ items: Comment[] }>(`/recipes/${recipeId}/comments`);
    setItems(res.items);
    router.refresh(); // the "made this" strip comes from the server
  }

  return (
    <>
      <section id="cooked" aria-label="Who has made this" className="mb-10 flex scroll-mt-24 flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {madeBy.cooks.length ? (
            <ul className="flex -space-x-2">
              {madeBy.cooks.map((u) => (
                <li key={u.id}>
                  <Link href={`/u/${u.username}`} title={u.name} aria-label={u.name} className="block rounded-full ring-2 ring-counter">
                    <Avatar name={u.name} username={u.username} image={u.image} size={36} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="text-ink-2">
            {madeBy.total === 0
              ? `Nobody's made this yet. Be the first to tell ${authorFirstName} how it went.`
              : madeBy.total === 1
                ? "1 cook has made this."
                : `${madeBy.total} cooks have made this.`}
          </p>
        </div>
        {viewerId ? (
          <Button
            onClick={() => {
              setMade(true);
              box.current?.focus();
            }}
          >
            <CookingPot size={18} weight="fill" />I made this
          </Button>
        ) : (
          <Link href={`/login?next=${encodeURIComponent(`${nextPath}#cooked`)}`} className={buttonClass("primary")}>
            <CookingPot size={18} weight="fill" />I made this
          </Link>
        )}
      </section>

      <section id="comments" aria-labelledby="comments-heading" className="scroll-mt-20">
        <h2 id="comments-heading" className="display mb-5 text-2xl">
          {total ? `${total} ${total === 1 ? "note" : "notes"} from cooks` : "Notes from cooks"}
        </h2>

        {viewerId ? (
          <CommentForm
            recipeId={recipeId}
            placeholder={made ? "How did it go? Halved it, used tofu, added more chilli…" : "Changed something? Got a tip? Leave the cook a note."}
            made={made}
            onMadeChange={setMade}
            uploadsEnabled={uploadsEnabled}
            inputRef={box}
            onPosted={async () => {
              if (made) toast(`Nice. ${authorFirstName} will get a nudge about it.`);
              setMade(false);
              await reload();
            }}
          />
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
                <CommentItem comment={c} recipeId={recipeId} viewerId={viewerId} onChange={reload} />
                {c.replies.length ? (
                  <ul className="mt-5 ml-5 flex flex-col gap-5 border-l-2 border-line pl-5">
                    {c.replies.map((r) => (
                      <li key={r.id}>
                        <CommentItem comment={r} recipeId={recipeId} viewerId={viewerId} onChange={reload} isReply />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-ink-2">No notes yet. Be the first to say how it went.</p>
        )}
      </section>
    </>
  );
}

function CommentItem({
  comment,
  recipeId,
  viewerId,
  onChange,
  isReply,
}: {
  comment: Comment;
  recipeId: string;
  viewerId: string | null;
  onChange: () => Promise<void>;
  isReply?: boolean;
}) {
  const [replying, setReplying] = useState(false);
  const [passingOn, setPassingOn] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    const undoesCook = comment.made && comment.author.id === viewerId;
    if (!confirm(undoesCook ? "Take down this note? It also comes off your cooked list." : "Take down this note?")) return;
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
        <p className="text-sm break-words">
          <Link href={`/u/${comment.author.username}`} className="font-semibold hover:underline">
            {comment.author.name}
          </Link>{" "}
          <time dateTime={comment.createdAt} className="whitespace-nowrap text-ink-3">
            {timeAgo(comment.createdAt)}
          </time>
          {comment.made ? <MadeItTag className="ml-2 align-middle" /> : null}
        </p>
        {comment.body ? <p className="mt-1 text-[1.0625rem] leading-relaxed break-words whitespace-pre-line">{comment.body}</p> : null}
        {comment.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={comment.photoUrl} alt={`${comment.author.name}'s version`} className="mt-3 max-h-80 max-w-full rounded-xl bg-wash object-cover" loading="lazy" />
        ) : null}
        <div className="mt-1.5 flex gap-4 text-sm font-semibold text-ink-3">
          {!isReply && viewerId ? (
            <button type="button" onClick={() => setReplying((r) => !r)} className="hover:text-ink">
              Reply
            </button>
          ) : null}
          {viewerId ? (
            <button type="button" onClick={() => setPassingOn(true)} className="hover:text-ink">
              Send to...
            </button>
          ) : null}
          {comment.canDelete ? (
            <button type="button" onClick={remove} disabled={busy} className="hover:text-beet">
              Delete
            </button>
          ) : null}
        </div>
        {passingOn ? <SendTo what={{ commentId: comment.id }} title={`${comment.author.name.split(" ")[0]}'s note`} onClose={() => setPassingOn(false)} /> : null}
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
  made = false,
  onMadeChange,
  uploadsEnabled,
  inputRef,
  onPosted,
}: {
  recipeId: string;
  parentId?: string;
  placeholder: string;
  autoFocus?: boolean;
  made?: boolean;
  /** Left out on replies, which can't be "I made this" notes. */
  onMadeChange?: (made: boolean) => void;
  uploadsEnabled?: boolean;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  onPosted: () => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const photo = made ? photoUrl : null;
  const empty = !body.trim() && !photo;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (empty) return;
    setPending(true);
    try {
      await api(`/recipes/${recipeId}/comments`, { method: "POST", json: { body, parentId: parentId ?? null, made, photoUrl: photo } });
      setBody("");
      setPhotoUrl(null);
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
        ref={inputRef}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        maxLength={1000}
        rows={parentId ? 2 : 3}
        autoFocus={autoFocus}
        aria-label={placeholder}
      />
      {made && uploadsEnabled ? (
        <ImagePicker value={photoUrl} onChange={setPhotoUrl} kind="step" label="Add your photo" className="aspect-[4/3] w-44 rounded-lg bg-wash" />
      ) : null}
      <div className="flex items-center justify-between gap-3">
        {onMadeChange ? (
          <button
            type="button"
            aria-pressed={made}
            onClick={() => onMadeChange(!made)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold",
              made ? "bg-haldi text-haldi-ink" : "text-ink-2 hover:bg-wash hover:text-ink",
            )}
          >
            <CookingPot size={18} weight={made ? "fill" : "regular"} />I made this
          </button>
        ) : (
          <span />
        )}
        <Button type="submit" size="sm" pending={pending} disabled={empty}>
          {parentId ? "Reply" : "Post note"}
        </Button>
      </div>
    </form>
  );
}
