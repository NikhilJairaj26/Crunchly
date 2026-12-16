import Link from "next/link";
import { ChatCircleText, ForkKnife } from "@phosphor-icons/react/dist/ssr";

import type { QuestionSummary } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { whenInWords } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { cn } from "@/lib/cn";

const PINS = ["#c8323f", "#2e6a3f", "#36557a", "#d59a1d"];

/** A question pinned to the Kitchen help board. */
export function QuestionCard({ q }: { q: QuestionSummary }) {
  const pin = PINS[q.id.charCodeAt(0) % PINS.length];
  return (
    <Link
      href={`/help/${q.id}`}
      className="post pinned group block px-5 pt-6 pb-4"
      style={{ "--tilt": tiltFor(q.id, 1.4), "--pin": pin } as React.CSSProperties}
    >
      {q.solved ? (
        <span className="absolute top-3 right-3 -rotate-6 rounded-md border-2 border-basil px-1.5 pt-0.5 text-[0.65rem] font-extrabold tracking-wider text-basil">SOLVED</span>
      ) : null}
      <h3 className={cn("display text-[1.25rem] leading-[1.4rem] text-balance group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4", q.solved && "pr-16")}>
        {q.title}
      </h3>
      {q.excerpt ? <p className="font-hand mt-2 line-clamp-3 text-[1.05rem] leading-snug text-ink-2">{q.excerpt}</p> : null}
      {q.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={q.photoUrl} alt="" className="mt-3 aspect-[4/3] w-full rounded-[2px] bg-wash object-cover" loading="lazy" />
      ) : null}
      {q.recipe ? (
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink-2">
          <ForkKnife size={15} aria-hidden /> About <span className="font-semibold text-ink">{q.recipe.title}</span>
        </p>
      ) : null}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-ink/15 pt-3 text-sm text-ink-2">
        <span className="flex min-w-0 items-center gap-2">
          <Avatar name={q.author.name} username={q.author.username} image={q.author.image} size={22} />
          <span className="truncate">
            {q.author.name.split(" ")[0]}, {whenInWords(q.createdAt)}
          </span>
        </span>
        <span className={cn("inline-flex shrink-0 items-center gap-1 font-semibold", q.answerCount ? "text-ink" : "text-beet")}>
          <ChatCircleText size={16} aria-hidden />
          {q.answerCount === 0 ? "No answers yet" : q.answerCount === 1 ? "1 answer" : `${q.answerCount} answers`}
        </span>
      </div>
    </Link>
  );
}
