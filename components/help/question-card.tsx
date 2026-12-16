import Link from "next/link";
import { ForkKnife } from "@phosphor-icons/react/dist/ssr";

import type { QuestionSummary } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { whenInWords } from "@/lib/format";
import { cn } from "@/lib/cn";
import { StuckButton } from "./stuck-button";

const first = (name: string) => name.split(" ")[0];
const answers = (n: number) => (n === 0 ? "No answers yet" : n === 1 ? "1 answer" : `${n} answers`);

/**
 * A Kitchen help question. "row" is a line on the board; "card" sits between dishes in the feed and on recipes.
 * When something worked, the answer is right there.
 */
export function QuestionCard({ q, layout = "card", viewerId }: { q: QuestionSummary; layout?: "card" | "row"; viewerId: string | null }) {
  const row = layout === "row";
  const stuck = <StuckButton questionId={q.id} count={q.stuckCount} stuck={q.stuckByMe} mine={q.author.id === viewerId} tall={row} signedIn={Boolean(viewerId)} />;
  const title = (
    <h3 className={cn("display text-balance", row ? "text-[1.45rem] leading-[1.05]" : "text-[1.75rem] leading-none")}>
      {/* The link covers the whole card; the stuck button sits above it. */}
      <Link href={`/help/${q.id}`} prefetch={false} className="group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 after:absolute after:inset-0">
        {q.title}
      </Link>
    </h3>
  );
  const body = q.solution ? (
    <p className="mt-3 border-l-4 border-basil pl-3.5 text-pretty">
      <span className="line-clamp-3">{q.solution.body}</span>
      <span className="text-sm text-ink-2">
        <b className="text-basil">Worked for {first(q.author.name)}.</b> From {first(q.solution.by)}
      </span>
    </p>
  ) : q.excerpt ? (
    <p className="mt-2 line-clamp-2 text-pretty text-ink-2">{q.excerpt}</p>
  ) : null;
  const about = q.recipe ? (
    <p className="mt-2.5 inline-flex items-center gap-1.5 text-sm text-ink-2">
      <ForkKnife size={15} aria-hidden /> About <span className="font-semibold text-ink">{q.recipe.title}</span>
    </p>
  ) : null;

  if (row) {
    return (
      <article className="group relative flex gap-4 py-5">
        {stuck}
        <div className="min-w-0 flex-1">
          {title}
          <p className="mt-1.5 text-sm text-ink-2">
            {first(q.author.name)}, {whenInWords(q.createdAt)}. <span className={q.answerCount ? undefined : "font-bold text-beet"}>{answers(q.answerCount)}</span>
          </p>
          {body}
          {about}
        </div>
        {q.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={q.photoUrl} alt="" className="size-20 shrink-0 rounded-xl bg-wash object-cover" loading="lazy" />
        ) : null}
      </article>
    );
  }
  return (
    <article className="group relative rounded-2xl bg-wash p-5">
      <div className="mb-4 flex items-center gap-3">
        <Avatar name={q.author.name} username={q.author.username} image={q.author.image} size={42} />
        <span className="leading-tight">
          <span className="block font-bold">{q.author.name}</span>
          <span className="block text-sm text-ink-2">{q.solved ? "asked in Kitchen help" : "is stuck, in Kitchen help"}</span>
        </span>
      </div>
      {title}
      {body}
      {q.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={q.photoUrl} alt="" className="mt-3 aspect-[4/3] w-full rounded-xl bg-wash-2 object-cover" loading="lazy" />
      ) : null}
      {about}
      <div className="mt-4 flex items-center justify-between gap-3">
        {stuck}
        <span className={cn("text-sm font-bold", !q.answerCount && "text-beet")}>{answers(q.answerCount)}</span>
      </div>
    </article>
  );
}
