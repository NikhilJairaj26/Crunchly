import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle, LinkSimple, MapPin } from "@phosphor-icons/react/dist/ssr";

import { QuestionCard } from "@/components/help/question-card";
import { CookLogWall } from "@/components/recipe/cook-log-wall";
import { GridSkeleton, RecipeGrid } from "@/components/recipe/grid";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileActions } from "@/components/user/profile-actions";
import { WeekStamps } from "@/components/user/week-stamps";
import { cn } from "@/lib/cn";
import { coverFor } from "@/lib/covers";
import { compactCount, whenInWords } from "@/lib/format";
import { gearLabel } from "@/lib/kitchen";
import { listCooksBy } from "@/lib/services/cook-log";
import { answersBy, listQuestions } from "@/lib/services/help";
import { listByAuthor } from "@/lib/services/recipes";
import { getProfile } from "@/lib/services/users";
import { currentViewer } from "@/lib/session";
import type { Profile } from "@/lib/types";

type Props = { params: Promise<{ username: string }>; searchParams: Promise<{ tab?: string; show?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default function ProfilePage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl">
          <Skeleton className="mb-10 h-72" />
          <GridSkeleton />
        </div>
      }
    >
      <ProfileView {...props} />
    </Suspense>
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const TABS = ["recipes", "cooked", "help"] as const;
type Tab = (typeof TABS)[number];
const PAGE = 20;

async function ProfileView({ params, searchParams }: Props) {
  const { username } = await params;
  const { tab: wanted, show: wantedShow } = await searchParams;
  const viewer = await currentViewer();
  const profile = await getProfile(username, viewer?.id ?? null);
  if (!profile) notFound();

  const first = profile.name.split(" ")[0];
  const tab: Tab = TABS.find((t) => t === wanted) ?? "recipes";
  const show = Math.min(Math.max(Number(wantedShow) || PAGE, PAGE), 200);
  const base = `/u/${profile.username}`;
  const tabs: { id: Tab; label: string }[] = [
    { id: "recipes", label: "Recipes" },
    { id: "cooked", label: "Cooked" },
    { id: "help", label: "Kitchen help" },
  ];
  const stats = [
    { n: profile.recipeCount, label: profile.recipeCount === 1 ? "recipe" : "recipes", href: base },
    { n: profile.madeCount, label: "cooked", href: `${base}?tab=cooked` },
    { n: profile.helpedCount, label: "helped", href: `${base}?tab=help`, title: "Answers that worked for someone" },
  ];
  const c = coverFor(profile.username);
  const gear = profile.kitchenGear.map(gearLabel);

  return (
    <div className="max-w-5xl">
      {/* A cook's own packet, in their own colour. */}
      <header className="packet -mx-4 -mt-6 rounded-none p-5 sm:mx-0 sm:mt-0 sm:rounded-2xl sm:p-8 lg:mr-14" style={{ "--c": c.bg, "--t": c.fg } as React.CSSProperties}>
        <div className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            <h1 className={cn("display tracking-[-0.06em] text-balance break-words", profile.name.length > 16 ? "text-[2.9rem] sm:text-[4.2rem]" : "text-[3.6rem] sm:text-[5.6rem]", "leading-[0.86] sm:leading-[0.86]")}>{profile.name}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
              <span>@{profile.username}</span>
              {profile.location ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={18} weight="fill" aria-hidden /> {profile.location}
                </span>
              ) : null}
              {profile.website ? (
                <a href={profile.website} target="_blank" rel="noopener nofollow ugc" className="inline-flex items-center gap-1 underline underline-offset-4">
                  <LinkSimple size={18} aria-hidden /> {hostOf(profile.website)}
                </a>
              ) : null}
            </p>
          </div>
          <span className="shrink-0 rounded-full ring-4 ring-[var(--t)]">
            <Avatar name={profile.name} username={profile.username} image={profile.image} size={84} className="text-3xl" />
          </span>
        </div>
        {profile.bio ? (
          <p className="mt-8 max-w-[34ch] text-xl leading-snug font-medium text-pretty whitespace-pre-line">{profile.bio}</p>
        ) : profile.isMe ? (
          <Link href="/profile/edit" className="mt-8 inline-block text-xl font-medium underline underline-offset-4">
            Say what you cook and where
          </Link>
        ) : null}
        <dl className="mt-8 flex gap-8 sm:gap-12">
          {stats.map((s) => (
            <Link key={s.label} href={s.href} scroll={false} title={s.title} className="group flex flex-col-reverse">
              <dt className="font-semibold group-hover:underline">{s.label}</dt>
              <dd className="display text-[2.8rem] leading-none tabular sm:text-[3.6rem]">{compactCount(s.n)}</dd>
            </Link>
          ))}
        </dl>
      </header>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 lg:mr-14">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-2">
          <Link href={`${base}/followers`} className="hover:text-ink">
            <b className="text-ink tabular">{compactCount(profile.followerCount)}</b> {profile.followerCount === 1 ? "follower" : "followers"}
          </Link>
          <Link href={`${base}/following`} className="hover:text-ink">
            <b className="text-ink tabular">{compactCount(profile.followingCount)}</b> following
          </Link>
          {profile.followsMe ? <span className="font-semibold text-ink">Follows you</span> : null}
        </p>
        {profile.isMe ? (
          <Link href="/profile/edit" className={buttonClass("outline")}>
            Edit profile
          </Link>
        ) : (
          <ProfileActions username={profile.username} userId={profile.id} name={profile.name} isFollowing={profile.isFollowing} isBlocked={profile.isBlocked} signedIn={Boolean(viewer)} />
        )}
      </div>

      {profile.isBlocked ? (
        <div className="mt-10">
          <Empty title={`You blocked ${profile.name}`}>Unblock them from the menu to see their recipes.</Empty>
        </div>
      ) : (
        <>
          <section aria-label="Their kitchen" className="mt-10 grid gap-x-14 gap-y-8 md:grid-cols-2 lg:mr-14">
            <div>
              <h2 className="mb-3 text-lg font-bold">This week</h2>
              <WeekStamps days={profile.cookedDays} name={profile.name} isMe={profile.isMe} />
            </div>
            {gear.length ? (
              <div>
                <h2 className="mb-3 text-lg font-bold">On the counter</h2>
                <ul className="flex flex-wrap gap-2">
                  {gear.map((g) => (
                    <li key={g} className="rounded-lg bg-wash px-3 py-1.5 font-semibold">
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            ) : profile.isMe ? (
              <div>
                <h2 className="mb-3 text-lg font-bold">On the counter</h2>
                <p className="text-ink-2">
                  Nothing yet.{" "}
                  <Link href="/settings#kitchen" className="font-semibold text-ink underline underline-offset-4">
                    Set out your tawa and cooker
                  </Link>
                </p>
              </div>
            ) : null}
          </section>

          <nav aria-label={`${first}'s kitchen`} className="mt-12 mb-6 flex gap-6 border-b border-line">
            {tabs.map((t) => (
              <Link
                key={t.id}
                href={t.id === "recipes" ? base : `${base}?tab=${t.id}`}
                scroll={false}
                aria-current={tab === t.id ? "page" : undefined}
                className={cn("-mb-px border-b-[3px] pb-2.5 text-lg font-bold", tab === t.id ? "border-ink" : "border-transparent text-ink-2 hover:text-ink")}
              >
                {t.label}
              </Link>
            ))}
          </nav>

          {tab === "recipes" ? <Recipes profile={profile} viewerId={viewer?.id ?? null} /> : null}
          {tab === "cooked" ? <Cooked profile={profile} viewerId={viewer?.id ?? null} show={show} /> : null}
          {tab === "help" ? <Help profile={profile} viewerId={viewer?.id ?? null} show={show} /> : null}
        </>
      )}
    </div>
  );
}

type TabProps = { profile: Profile; viewerId: string | null; show: number };

async function Recipes({ profile, viewerId }: Omit<TabProps, "show">) {
  const recipes = await listByAuthor({ authorId: profile.id, viewerId, limit: 18 });
  if (recipes.items.length) return <RecipeGrid key={profile.username} initial={recipes} source={`/users/${profile.username}/recipes`} signedIn={Boolean(viewerId)} />;
  return profile.isMe ? (
    <Empty title="Your first recipe goes here" action={<Link href="/new" className={buttonClass("primary")}>Write a recipe</Link>}>
      Start with the thing people always ask you to make.
    </Empty>
  ) : (
    <Empty title="No recipes yet">{profile.name.split(" ")[0]} is still tasting.</Empty>
  );
}

function ShowMore({ href }: { href: string }) {
  return (
    <Link href={href} scroll={false} className={buttonClass("outline", "md", "mt-6")}>
      Show more
    </Link>
  );
}

async function Cooked({ profile, viewerId, show }: TabProps) {
  const logs = await listCooksBy(profile.id, viewerId, show + 1);
  if (logs.length)
    return (
      <div className="max-w-2xl">
        <CookLogWall logs={logs.slice(0, show)} />
        {logs.length > show ? <ShowMore href={`/u/${profile.username}?tab=cooked&show=${show + PAGE}`} /> : null}
      </div>
    );
  return profile.isMe ? (
    <Empty title="Nothing cooked yet" action={<Link href="/" className={buttonClass("primary")}>Find something to cook</Link>}>
      Make someone&apos;s recipe, tap &ldquo;I made this&rdquo;, and how it went shows up here.
    </Empty>
  ) : (
    <Empty title="Nothing cooked yet">When {profile.name.split(" ")[0]} makes someone&apos;s recipe, it shows up here.</Empty>
  );
}

async function Help({ profile, viewerId, show }: TabProps) {
  const [asked, given] = await Promise.all([listQuestions({ viewerId, authorId: profile.id, limit: show }), answersBy(profile.id, viewerId, show + 1)]);
  const first = profile.name.split(" ")[0];
  if (!asked.items.length && !given.length)
    return profile.isMe ? (
      <Empty title="No questions, no answers" action={<Link href="/help?filter=unanswered" className={buttonClass("primary")}>See who&apos;s stuck</Link>}>
        Somebody out there has the problem you fixed last week.
      </Empty>
    ) : (
      <Empty title="Quiet so far">{first} hasn&apos;t asked or answered anything yet.</Empty>
    );
  return (
    <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
      {given.length ? (
        <section aria-labelledby="answered">
          <h2 id="answered" className="display text-2xl">
            Answered
          </h2>
          <ul className="mt-2 divide-y divide-line">
            {given.slice(0, show).map((a) => (
              <li key={a.id}>
                <Link href={`/help/${a.question.id}`} prefetch={false} className="group block py-4">
                  <span className="block font-bold text-balance group-hover:underline">{a.question.title}</span>
                  <span className={cn("mt-1.5 line-clamp-3 text-pretty", a.isSolution && "border-l-4 border-basil pl-3.5")}>{a.body}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm text-ink-2">
                    {a.isSolution ? (
                      <span className="inline-flex items-center gap-1 font-bold text-basil">
                        <CheckCircle size={16} weight="fill" aria-hidden /> Worked for {a.question.askedBy.split(" ")[0]}
                      </span>
                    ) : null}
                    {a.helpfulCount ? <span>Helped {a.helpfulCount}</span> : null}
                    <span>{whenInWords(a.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {asked.items.length ? (
        <section aria-labelledby="asked">
          <h2 id="asked" className="display text-2xl">
            Asked
          </h2>
          <ul className="mt-2 divide-y divide-line">
            {asked.items.map((q) => (
              <li key={q.id}>
                <QuestionCard q={q} layout="row" viewerId={viewerId} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {asked.nextCursor || given.length > show ? (
        <div className="lg:col-span-2">
          <ShowMore href={`/u/${profile.username}?tab=help&show=${show + PAGE}`} />
        </div>
      ) : null}
    </div>
  );
}
