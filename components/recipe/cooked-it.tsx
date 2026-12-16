"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera, CookingPot, Trash, X } from "@phosphor-icons/react";
import { toast } from "sonner";

import type { CookLog } from "@/lib/types";
import { api, RequestError, uploadImage } from "@/lib/client/api";
import { whenInWords } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";

/**
 * "I made this": a button to say you cooked it (with your photo and a line about how it went),
 * and the wall of everyone who has.
 */
export function CookedIt({
  recipeId,
  recipeSlug,
  authorFirstName,
  initial,
  total,
  signedIn,
  uploadsEnabled,
}: {
  recipeId: string;
  recipeSlug: string;
  authorFirstName: string;
  initial: CookLog[];
  total: number;
  signedIn: boolean;
  uploadsEnabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [logs, setLogs] = useState(initial);
  const [count, setCount] = useState(total);
  const router = useRouter();

  return (
    <section id="cooked" aria-labelledby="cooked-heading" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="cooked-heading" className="display text-2xl">
            Cooked it
          </h2>
          <p className="mt-1 text-ink-2">
            {count === 0
              ? `Nobody's posted theirs yet. Be the first to tell ${authorFirstName} how it went.`
              : count === 1
                ? "1 cook has made this."
                : `${count} cooks have made this.`}
          </p>
        </div>
        {!open ? (
          signedIn ? (
            <Button onClick={() => setOpen(true)}>
              <CookingPot size={18} weight="fill" />I made this
            </Button>
          ) : (
            <Link href={`/login?next=${encodeURIComponent(`/r/${recipeSlug}#cooked`)}`} className={buttonClass("primary")}>
              <CookingPot size={18} weight="fill" />I made this
            </Link>
          )
        ) : null}
      </div>

      {open ? (
        <Composer
          recipeId={recipeId}
          uploadsEnabled={uploadsEnabled}
          onCancel={() => setOpen(false)}
          onDone={() => {
            setOpen(false);
            setCount((c) => c + 1);
            toast(`Nice. ${authorFirstName} will see it in their activity.`);
            api<{ items: CookLog[] }>(`/recipes/${recipeId}/cooks`).then((r) => setLogs(r.items)).catch(() => router.refresh());
          }}
        />
      ) : null}

      {logs.length ? (
        <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
          {logs.map((l) => (
            <li key={l.id}>
              <LogCard
                log={l}
                onDelete={async () => {
                  try {
                    await api(`/cooks/${l.id}`, { method: "DELETE" });
                    setLogs((xs) => xs.filter((x) => x.id !== l.id));
                    setCount((c) => Math.max(0, c - 1));
                  } catch {
                    toast.error("Couldn't remove that.");
                  }
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function LogCard({ log, onDelete }: { log: CookLog; onDelete: () => void }) {
  return (
    <figure className={cn("post relative h-full p-2", !log.photoUrl && "ruled pt-3 pl-9", log.canDelete && !log.photoUrl && "pr-9")} style={{ "--tilt": tiltFor(log.id, 1.5) } as React.CSSProperties}>
      {log.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={log.photoUrl} alt={`${log.cook.name}'s version`} className="aspect-square w-full rounded-[2px] bg-wash object-cover" loading="lazy" />
      ) : null}
      <figcaption className={cn(log.photoUrl ? "px-1.5 pt-2.5 pb-1" : "pr-2 pb-1")}>
        {log.note ? <p className="font-hand text-[1.08rem] leading-[1.6rem] text-ink">{log.note}</p> : null}
        <Link href={`/u/${log.cook.username}`} className="mt-1.5 flex items-center gap-2 text-sm leading-tight text-ink-2 hover:text-ink">
          <Avatar name={log.cook.name} username={log.cook.username} image={log.cook.image} size={24} />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink">{log.cook.name}</span>
            <span className="block truncate text-xs">{whenInWords(log.createdAt)}</span>
          </span>
        </Link>
      </figcaption>
      {log.canDelete ? (
        <button type="button" onClick={onDelete} aria-label="Remove your cook" className="absolute top-2 right-2 rounded-lg bg-paper/90 p-1.5 text-ink-3 hover:text-beet">
          <Trash size={16} />
        </button>
      ) : null}
    </figure>
  );
}

function Composer({
  recipeId,
  uploadsEnabled,
  onCancel,
  onDone,
}: {
  recipeId: string;
  uploadsEnabled: boolean;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function choose(f: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const photoUrl = file ? await uploadImage(file, "step") : null;
      await api(`/recipes/${recipeId}/cooks`, { method: "POST", json: { note: note.trim() || null, photoUrl } });
      choose(null);
      onDone();
    } catch (err) {
      toast.error(err instanceof RequestError ? err.message : "Couldn't post that. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="post mt-6 flex flex-col gap-4 p-4 sm:flex-row sm:p-5" style={{ "--tilt": "0deg" } as React.CSSProperties}>
      {uploadsEnabled ? (
        <label className="relative flex aspect-square w-full shrink-0 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[3px] bg-wash text-sm font-semibold text-ink-2 hover:text-ink sm:w-44">
          {preview ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Your photo" className="absolute inset-0 size-full object-cover" />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  choose(null);
                }}
                aria-label="Remove photo"
                className="absolute top-2 right-2 rounded-lg bg-paper/90 p-1.5 text-ink"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <Camera size={28} />
              Add your photo
            </>
          )}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => choose(e.target.files?.[0] ?? null)} />
        </label>
      ) : null}
      <div className="flex flex-1 flex-col gap-3">
        <label htmlFor="cooked-note" className="font-semibold">
          How did it go?
        </label>
        <Textarea
          id="cooked-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={280}
          rows={3}
          placeholder="Halved it, used tofu, added more chilli…"
          className="font-hand text-[1.1rem]"
        />
        <div className="mt-auto flex items-center justify-between gap-3">
          <span className="text-xs text-ink-3 tabular">{280 - note.length} left</span>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onCancel} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" pending={pending} disabled={!note.trim() && !file}>
              Post it
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
