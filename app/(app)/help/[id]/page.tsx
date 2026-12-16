import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle, ForkKnife } from "@phosphor-icons/react/dist/ssr";

import { Answers } from "@/components/help/answers";
import { StuckButton } from "@/components/help/stuck-button";
import { ShareButton } from "@/components/recipe/share-button";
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
    <article className="max-w-3xl">
      <Link href="/help" className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
        <ArrowLeft size={16} /> Kitchen help
      </Link>

      <div>
        {q.solved ? (
          <p className="mb-3 inline-flex items-center gap-1.5 font-bold text-basil">
            <CheckCircle size={20} weight="fill" aria-hidden /> Sorted
          </p>
        ) : null}
        <h1 className="display text-[2.6rem] leading-[0.95] text-balance sm:text-[3.6rem]">{q.title}</h1>
        {q.body ? <p className="mt-5 text-lg text-pretty whitespace-pre-line">{q.body}</p> : null}
        {q.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={q.photoUrl} alt="" className="mt-5 max-h-[28rem] w-full rounded-lg bg-wash object-cover" />
        ) : null}
        {q.recipe ? (
          <Link href={`/r/${q.recipe.slug}`} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-wash px-3 py-2 text-sm hover:bg-wash-2">
            <ForkKnife size={16} /> About <b className="font-semibold">{q.recipe.title}</b>
          </Link>
        ) : null}
        {q.tags.length ? (
          <div className="mt-4 -ml-2 flex flex-wrap gap-1">
            {q.tags.map((t) => (
              <Link key={t} href={`/help?tag=${encodeURIComponent(t)}`} className="rounded-md px-2 py-1 text-sm font-semibold text-ink-2 capitalize hover:bg-wash hover:text-ink">
                {t}
              </Link>
            ))}
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-2">
          <Link href={`/u/${q.author.username}`} className="flex items-center gap-2 hover:text-ink">
            <Avatar name={q.author.name} username={q.author.username} image={q.author.image} size={28} />
            <span>
              Asked by <b className="font-semibold text-ink">{q.author.name}</b>, {whenInWords(q.createdAt)}
            </span>
          </Link>
          <span className="flex items-center gap-1">
            <span className="rounded-xl bg-wash">
              <StuckButton questionId={q.id} count={q.stuckCount} stuck={q.stuckByMe} mine={q.isMine} signedIn={Boolean(viewer)} />
            </span>
            <ShareButton title={q.title} path={`/help/${q.id}`} compact send={viewer ? { questionId: q.id } : undefined} />
            {!q.isMine ? <ReportButton targetType="question" targetId={q.id} signedIn={Boolean(viewer)} label="" /> : null}
          </span>
        </div>
      </div>

      <Answers question={q} signedIn={Boolean(viewer)} viewerId={viewer?.id ?? null} uploadsEnabled={Boolean(env.cloudinary)} />
    </article>
  );
}
