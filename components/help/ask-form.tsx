"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ForkKnife, X } from "@phosphor-icons/react";
import { toast } from "sonner";

import { api, RequestError } from "@/lib/client/api";
import { Button, buttonClass } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { ImagePicker } from "@/components/editor/image-picker";

const EXAMPLES = [
  "What can I use instead of oregano?",
  "Why does my dal turn out watery?",
  "How do I stop rice sticking to the pot?",
  "Can I make this without a pressure cooker?",
];

/** Ask the kitchen. Starts as one line; opens up for details, a photo and a linked recipe. */
export function AskForm({
  signedIn,
  recipe,
  uploadsEnabled,
  startOpen,
}: {
  signedIn: boolean;
  recipe?: { id: string; title: string } | null;
  uploadsEnabled: boolean;
  startOpen?: boolean;
}) {
  const [open, setOpen] = useState(Boolean(startOpen));
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [linked, setLinked] = useState(recipe ?? null);
  const [tags, setTags] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [example] = useState(() => EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]);
  const router = useRouter();

  if (!signedIn) {
    return (
      <div className="post flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6" style={{ "--tilt": "0deg" } as React.CSSProperties}>
        <p>
          <span className="display block text-xl">Stuck on something?</span>
          <span className="text-ink-2">Join to ask a question or help someone else out.</span>
        </p>
        <Link href="/signup?next=/help" className={buttonClass("primary")}>
          Join and ask
        </Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setErrors({});
    try {
      const created = await api<{ id: string }>("/help", {
        method: "POST",
        json: {
          title,
          body,
          photoUrl,
          recipeId: linked?.id ?? null,
          tags: tags
            .split(",")
            .map((t) => t.trim().toLowerCase().replace(/[^a-z0-9 -]/g, ""))
            .filter((t) => t.length >= 2)
            .slice(0, 4),
        },
      });
      toast("Pinned to the board. You'll get a ticket in Activity when someone answers.");
      router.push(`/help/${created.id}`);
    } catch (err) {
      if (err instanceof RequestError) {
        setErrors(err.fields ?? {});
        toast.error(err.message);
      } else toast.error("Couldn't post that. Try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="post px-5 py-5 sm:px-6" style={{ "--tilt": "0deg" } as React.CSSProperties}>
      <label htmlFor="ask-title" className="display block text-xl">
        Ask the kitchen
      </label>
      <Input
        id="ask-title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onFocus={() => setOpen(true)}
        maxLength={140}
        placeholder={example}
        aria-invalid={errors.title ? true : undefined}
        className="mt-3 h-12 text-[1.02rem]"
      />
      {errors.title ? <p className="mt-1.5 text-sm text-beet">{errors.title}</p> : null}

      {open ? (
        <div className="mt-4 flex flex-col gap-4">
          <div>
            <label htmlFor="ask-body" className="text-sm font-semibold">
              More detail <span className="font-normal text-ink-3">(optional)</span>
            </label>
            <Textarea
              id="ask-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="What you tried, what you have, what went wrong…"
              className="font-hand mt-1.5 text-[1.1rem]"
            />
          </div>

          <div className="flex flex-wrap items-start gap-4">
            {uploadsEnabled ? (
              <ImagePicker value={photoUrl} onChange={setPhotoUrl} kind="step" label="Add a photo" className="aspect-[4/3] w-40 rounded-lg bg-wash" />
            ) : null}
            <div className="min-w-48 flex-1">
              <label htmlFor="ask-tags" className="text-sm font-semibold">
                Topics <span className="font-normal text-ink-3">(comma separated, optional)</span>
              </label>
              <Input id="ask-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="substitutes, rice, baking" className="mt-1.5" maxLength={100} />
              {linked ? (
                <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-wash px-3 py-1.5 text-sm">
                  <ForkKnife size={15} /> About <b className="font-semibold">{linked.title}</b>
                  <button type="button" onClick={() => setLinked(null)} aria-label="Unlink recipe" className="rounded p-0.5 hover:bg-wash-2">
                    <X size={13} />
                  </button>
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Not now
            </Button>
            <Button type="submit" pending={pending} disabled={title.trim().length < 8}>
              Pin it to the board
            </Button>
          </div>
        </div>
      ) : null}
    </form>
  );
}
