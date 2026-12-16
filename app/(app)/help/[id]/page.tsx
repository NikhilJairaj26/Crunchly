import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ForkKnife } from "@phosphor-icons/react/dist/ssr";

import { Answers } from "@/components/help/answers";
import { Avatar } from "@/components/ui/avatar";
import { ReportButton } from "@/components/user/report-button";
import { whenInWords } from "@/lib/format";
import { env } from "@/lib/env";
import { currentViewer } from "@/lib/session";
import { getQuestion } from "@/lib/services/help";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const q = await getQuestion(id, null).catch(() => null);
  return q ? { title: q.title, description: q.excerpt ?? "A question on CrunchLy Kitchen help." } : { title: "Kitchen help" };
}

export default async function QuestionPage({ params }: Props) {
  const { id } = await params;
  const viewer = await currentViewer();
  const q = await getQuestion(id, viewer?.id ?? null);
  if (!q) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/help" className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
        <ArrowLeft size={16} /> Kitchen help
      </Link>

      <div className="post pinned px-6 pt-8 pb-6 sm:px-9" style={{ "--tilt": "-0.4deg" } as React.CSSProperties}>
        {q.solved ? (
          <span className="absolute top-4 right-5 -rotate-6 rounded-md border-2 border-basil px-2 pt-0.5 text-xs font-extrabold tracking-wider text-basil">SOLVED</span>
        ) : null}
        <h1 className="display pr-16 text-[2rem] leading-[1.05] text-balance sm:text-[2.4rem]">{q.title}</h1>
        {q.body ? <p className="font-hand mt-4 text-[1.25rem] leading-snug whitespace-pre-line text-ink">{q.body}</p> : null}
        {q.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={q.photoUrl} alt="" className="mt-5 max-h-[28rem] w-full rounded-[2px] bg-wash object-cover" />
        ) : null}
        {q.recipe ? (
          <Link href={`/r/${q.recipe.slug}`} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-wash px-3 py-2 text-sm hover:bg-wash-2">
            <ForkKnife size={16} /> About <b className="font-semibold">{q.recipe.title}</b>
          </Link>
        ) : null}
        {q.tags.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {q.tags.map((t) => (
              <Link key={t} href={`/help?tag=${encodeURIComponent(t)}`} className="paper-label px-2.5 pt-1 pb-0.5 text-[0.95rem]">
                {t}
              </Link>
            ))}
          </div>
        ) : null}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-ink/15 pt-4 text-sm text-ink-2">
          <Link href={`/u/${q.author.username}`} className="flex items-center gap-2 hover:text-ink">
            <Avatar name={q.author.name} username={q.author.username} image={q.author.image} size={28} />
            <span>
              Asked by <b className="font-semibold text-ink">{q.author.name}</b>, {whenInWords(q.createdAt)}
            </span>
          </Link>
          {!q.isMine ? <ReportButton targetType="question" targetId={q.id} signedIn={Boolean(viewer)} /> : null}
        </div>
      </div>

      <Answers question={q} signedIn={Boolean(viewer)} viewerId={viewer?.id ?? null} uploadsEnabled={Boolean(env.cloudinary)} />
    </article>
  );
}
