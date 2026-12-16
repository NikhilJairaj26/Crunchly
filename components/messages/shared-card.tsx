import Image from "next/image";
import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react";

import { packetStyle } from "@/components/recipe/packet";
import { bigTime } from "@/lib/format";
import type { ChatMessage } from "@/lib/types";

/** Something sent in a chat: a recipe as a small packet, a question or a note as a slip. */
export function SharedCard({ message: m }: { message: ChatMessage }) {
  if (m.recipe) {
    const time = m.recipe.totalMinutes ? bigTime(m.recipe.totalMinutes) : null;
    return (
      <Link href={`/r/${m.recipe.slug}`} style={packetStyle(m.recipe.title, m.recipe.slug)} className="packet flex w-72 max-w-full overflow-hidden rounded-xl">
        {m.recipe.coverUrl ? (
          <span className="relative w-24 shrink-0">
            <Image src={m.recipe.coverUrl} alt="" fill sizes="6rem" className="object-cover" />
          </span>
        ) : null}
        <span className="flex min-h-24 min-w-0 flex-1 flex-col justify-between gap-2 p-3">
          <span className="display line-clamp-2 pb-0.5 text-xl leading-tight">{m.recipe.title}</span>
          {time ? (
            <span className="flex items-baseline gap-1 text-sm font-bold">
              <span className="display text-3xl leading-none">{time.n}</span> {time.unit}
            </span>
          ) : null}
        </span>
      </Link>
    );
  }
  if (m.question) {
    return (
      <Link href={`/help/${m.question.id}`} className="block w-72 max-w-full rounded-xl p-3.5 shadow-[inset_0_0_0_1.5px_var(--wash-2)] hover:bg-wash">
        <span className="display line-clamp-3 block text-xl leading-tight">{m.question.title}</span>
        <span className="mt-2 flex items-center gap-1 text-sm font-semibold text-ink-2">
          {m.question.solved ? (
            <>
              <CheckCircle size={16} weight="fill" className="text-basil" aria-hidden /> Sorted
            </>
          ) : m.question.answerCount ? (
            `${m.question.answerCount} ${m.question.answerCount === 1 ? "answer" : "answers"}`
          ) : (
            "No answers yet"
          )}
        </span>
      </Link>
    );
  }
  if (m.note) {
    return (
      <Link href={`/r/${m.note.recipeSlug}#comments`} style={packetStyle(m.note.recipeTitle, m.note.recipeSlug)} className="block w-72 max-w-full rounded-xl border-l-[6px] border-[var(--c)] bg-wash p-3.5 hover:bg-wash-2">
        <span className="line-clamp-4 block text-pretty">{m.note.body || "Made it."}</span>
        <span className="mt-2 block text-sm text-ink-2">
          <b className="text-ink">{m.note.by.split(" ")[0]}</b> on {m.note.recipeTitle}
        </span>
      </Link>
    );
  }
  return null;
}
