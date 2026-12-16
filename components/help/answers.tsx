"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle, HandsClapping, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";

import type { Answer, QuestionDetail } from "@/lib/types";
import { api, RequestError } from "@/lib/client/api";
import { whenInWords } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { ImagePicker } from "@/components/editor/image-picker";
import { ReportButton } from "@/components/user/report-button";
import { cn } from "@/lib/cn";

/** Answers on index cards, "This helped" on each, the asker can stamp the one that worked, and a box to add yours. */
export function Answers({
  question,
  signedIn,
  viewerId,
  uploadsEnabled,
}: {
  question: QuestionDetail;
  signedIn: boolean;
  viewerId: string | null;
  uploadsEnabled: boolean;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState(question.answers);
  const [body, setBody] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await api(`/help/${question.id}/answers`, { method: "POST", json: { body, photoUrl } });
      setBody("");
      setPhotoUrl(null);
      const fresh = await api<QuestionDetail>(`/help/${question.id}`);
      setAnswers(fresh.answers);
      toast(`Thanks. ${question.author.name.split(" ")[0]} will get a ticket in Activity.`);
    } catch (err) {
      toast.error(err instanceof RequestError ? err.message : "Couldn't post that.");
    } finally {
      setPending(false);
    }
  }

  async function helped(a: Answer) {
    if (!signedIn) return router.push(`/login?next=/help/${question.id}`);
    const on = !a.helpedByMe;
    setAnswers((xs) => xs.map((x) => (x.id === a.id ? { ...x, helpedByMe: on, helpfulCount: x.helpfulCount + (on ? 1 : -1) } : x)));
    try {
      await api(`/answers/${a.id}/helpful`, { method: on ? "PUT" : "DELETE" });
    } catch (err) {
      setAnswers((xs) => xs.map((x) => (x.id === a.id ? a : x)));
      toast.error(err instanceof RequestError ? err.message : "Couldn't do that.");
    }
  }

  async function solve(a: Answer) {
    const next = a.isSolution ? null : a.id;
    setAnswers((xs) => xs.map((x) => ({ ...x, isSolution: x.id === next })).sort((x, y) => Number(y.isSolution) - Number(x.isSolution)));
    try {
      await api(`/help/${question.id}/solved`, { method: "PUT", json: { answerId: next } });
      if (next) toast("Marked as what worked. Thanks for closing the loop.");
      router.refresh();
    } catch {
      toast.error("Couldn't update that.");
      setAnswers(question.answers);
    }
  }

  async function remove(a: Answer) {
    try {
      await api(`/answers/${a.id}`, { method: "DELETE" });
      setAnswers((xs) => xs.filter((x) => x.id !== a.id));
    } catch {
      toast.error("Couldn't delete that.");
    }
  }

  return (
    <section aria-labelledby="answers-heading" className="mt-12">
      <h2 id="answers-heading" className="display mb-6 text-2xl">
        {answers.length === 0 ? "No answers yet" : answers.length === 1 ? "1 answer" : `${answers.length} answers`}
      </h2>

      <ol className="flex flex-col gap-6">
        {answers.map((a) => (
          <li key={a.id} className={cn("post ruled relative pt-4 pr-5 pb-3 pl-10", a.isSolution && "shadow-[0_0_0_2px_var(--basil),0_18px_30px_-24px_var(--paper-shadow)]")} style={{ "--tilt": tiltFor(a.id, 0.5) } as React.CSSProperties}>
            {a.isSolution ? (
              <span className="absolute -top-3 right-5 inline-flex rotate-2 items-center gap-1 rounded-md bg-accent px-2 py-1 text-xs font-bold text-accent-ink">
                <CheckCircle size={14} weight="fill" /> This worked for {question.author.name.split(" ")[0]}
              </span>
            ) : null}
            <p className="text-[1.02rem] leading-[1.6rem] whitespace-pre-line">{a.body}</p>
            {a.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={a.photoUrl} alt="" className="mt-3 max-h-80 rounded-[2px] bg-wash object-cover" loading="lazy" />
            ) : null}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm leading-[1.6rem]">
              <Link href={`/u/${a.author.username}`} className="flex items-center gap-2 text-ink-2 hover:text-ink">
                <Avatar name={a.author.name} username={a.author.username} image={a.author.image} size={24} />
                <span>
                  <b className="font-semibold text-ink">{a.author.name}</b>, {whenInWords(a.createdAt)}
                </span>
              </Link>
              <span className="flex items-center gap-1">
                {a.author.id !== viewerId ? (
                  <button
                    type="button"
                    onClick={() => helped(a)}
                    aria-pressed={a.helpedByMe}
                    className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-semibold tabular", a.helpedByMe ? "bg-basil/15 text-basil" : "text-ink-2 hover:bg-wash hover:text-ink")}
                  >
                    <HandsClapping size={17} weight={a.helpedByMe ? "fill" : "regular"} />
                    This helped{a.helpfulCount ? ` · ${a.helpfulCount}` : ""}
                  </button>
                ) : a.helpfulCount ? (
                  <span className="px-2 text-ink-3">Helped {a.helpfulCount}</span>
                ) : null}
                {question.isMine ? (
                  <button type="button" onClick={() => solve(a)} className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-semibold", a.isSolution ? "text-basil" : "text-ink-2 hover:bg-wash hover:text-ink")}>
                    <CheckCircle size={17} weight={a.isSolution ? "fill" : "regular"} />
                    {a.isSolution ? "Worked" : "This worked"}
                  </button>
                ) : null}
                {a.canDelete ? (
                  <button type="button" onClick={() => remove(a)} aria-label="Delete your answer" className="rounded-lg p-1.5 text-ink-3 hover:bg-wash hover:text-beet">
                    <Trash size={16} />
                  </button>
                ) : (
                  <ReportButton targetType="answer" targetId={a.id} signedIn={signedIn} label="" />
                )}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10">
        {signedIn ? (
          <form onSubmit={post} className="post px-5 py-5 sm:px-6" style={{ "--tilt": "0deg" } as React.CSSProperties}>
            <label htmlFor="answer-body" className="display block text-xl">
              {question.isMine ? "Add more detail or an update" : "Know the answer?"}
            </label>
            <p className="mt-1 text-sm text-ink-2">Say what worked for you. Simple is good. Everyone started somewhere.</p>
            <Textarea id="answer-body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} rows={4} className="mt-3" placeholder="Try this…" />
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
              {uploadsEnabled ? <ImagePicker value={photoUrl} onChange={setPhotoUrl} kind="step" label="Add a photo" className="aspect-[4/3] w-32 rounded-lg bg-wash" /> : <span />}
              <Button type="submit" pending={pending} disabled={body.trim().length < 2}>
                Post answer
              </Button>
            </div>
          </form>
        ) : (
          <div className="post flex flex-wrap items-center justify-between gap-4 px-5 py-5" style={{ "--tilt": "0deg" } as React.CSSProperties}>
            <p className="text-ink-2">Know the answer? Join to help out.</p>
            <Link href={`/signup?next=/help/${question.id}`} className={buttonClass("primary")}>
              Join and answer
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
