import { FlashList } from "@shopify/flash-list";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import type { CookLog, QuestionSummary, RecipeCard, UserSummary } from "@/shared/types";
import { FeedFilters, filterQuery, Hero, KitchenNudge, Plates, Tonight, type Filters } from "@/components/home";
import { usePages } from "@/components/lists";
import { RecipePost } from "@/components/post";
import { QuestionCard } from "@/components/question-card";
import { TopBar } from "@/components/top-bar";
import { Empty, Failed, Skeleton, T, Tabs } from "@/components/ui";
import { UserRow } from "@/components/user-row";
import { api } from "@/lib/api";
import { useKitchen, usePull, useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";

type Row = { kind: "recipe"; id: string; recipe: RecipeCard } | { kind: "question"; id: string; question: QuestionSummary } | { kind: "cooks"; id: string };

export default function Feed() {
  const c = useTheme();
  const { viewer } = useViewer();
  const me = viewer?.id ?? null;
  const [tab, setTab] = useState<"explore" | "following">("explore");
  const [filters, setFilters] = useState<Filters>({ fit: true });
  const kitchen = useKitchen().data;
  const kitchenSet = Boolean(kitchen && (kitchen.gear.length || kitchen.diet !== "any"));
  const query = filterQuery(filters, kitchenSet);
  const plain = tab === "explore" && !filters.tag && !filters.time && !filters.budget && !filters.few;

  const feed = usePages<RecipeCard>(["feed", me, tab, query], `/feed?limit=12&tab=${tab}${query ? `&${query}` : ""}`);
  const home = useQuery({ queryKey: ["home", me], queryFn: () => api<{ made: CookLog[]; featured: RecipeCard | null; cooks: UserSummary[] }>("/home") }).data;
  const tags = useQuery({ queryKey: ["tags", "recipes"], queryFn: () => api<{ items: string[] }>("/tags"), staleTime: 600_000 }).data?.items ?? [];
  const questions = useQuery({ queryKey: ["help", me, "feed"], queryFn: () => api<{ items: QuestionSummary[] }>("/help?limit=8") }).data?.items;
  const pull = usePull("feed", "home", "help", "unread", "app");

  const featured = plain ? (home?.featured ?? null) : null;
  const cooks = home?.cooks ?? [];
  const rows = useMemo(() => {
    const out: Row[] = [];
    const ask = tab === "explore" && !filters.tag ? [...(questions ?? [])] : [];
    feed.items
      .filter((r) => r.id !== featured?.id)
      .forEach((recipe, i) => {
        out.push({ kind: "recipe", id: recipe.id, recipe });
        if (i === 1 && cooks.length && plain) out.push({ kind: "cooks", id: "cooks" });
        // A question after every third dish, so the two sides of the site meet.
        if (i % 3 === 2 && ask.length) {
          const question = ask.shift()!;
          out.push({ kind: "question", id: question.id, question });
        }
      });
    return out;
  }, [feed.items, featured?.id, questions, tab, filters.tag, cooks.length, plain]);

  const filtered = !plain && tab === "explore";
  return (
    <View style={{ flex: 1 }}>
      <TopBar />
      <FlashList
        data={rows}
        keyExtractor={(r) => r.id}
        getItemType={(r) => r.kind}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}
        refreshing={pull.refreshing}
        onRefresh={pull.onRefresh}
        onEndReached={feed.more}
        onEndReachedThreshold={0.8}
        ListHeaderComponent={
          <View style={{ gap: 18, paddingBottom: 26 }}>
            {viewer ? (
              <>
                <Tabs items={[["explore", "Explore"], ["following", "Following"]] as const} value={tab} onChange={setTab} />
                <Plates logs={home?.made ?? []} />
              </>
            ) : (
              <>
                <Hero made={home?.made ?? []} />
                <T variant="title" size={30} style={{ marginTop: 14 }}>
                  On the stove
                </T>
              </>
            )}
            <FeedFilters value={filters} onChange={setFilters} kitchenSet={kitchenSet} tags={tab === "explore" ? tags : []} />
            {viewer && kitchen && !kitchen.onboarded ? <KitchenNudge /> : null}
            {tab === "explore" && !filters.tag ? <Tonight /> : null}
            {featured ? (
              <View style={{ gap: 12, marginTop: 8 }}>
                <T variant="title">Everyone should make this once</T>
                <RecipePost recipe={featured} />
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ paddingBottom: 34 }}>
            {item.kind === "recipe" ? (
              <RecipePost recipe={item.recipe} />
            ) : item.kind === "question" ? (
              <QuestionCard q={item.question} layout="card" />
            ) : (
              <View>
                <T variant="title">Cooks to follow</T>
                <T variant="small" size={16} style={{ marginBottom: 6 }}>
                  Have a nose around their kitchens.
                </T>
                {cooks.slice(0, 4).map((u) => (
                  <UserRow key={u.id} user={u} follow />
                ))}
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          feed.isPending ? (
            <View style={{ gap: 12 }}>
              <Skeleton style={{ height: 42, width: "60%" }} />
              <Skeleton style={{ aspectRatio: 4 / 5 }} />
            </View>
          ) : feed.isError ? (
            <Failed error={feed.error} onRetry={() => feed.refetch()} />
          ) : tab === "following" && !query ? (
            <Empty title="Quiet in here" action={{ label: "Find some cooks", onPress: () => router.push("/search") }}>
              Follow a few people whose food you&apos;d happily eat, and their cooking lands here.
            </Empty>
          ) : filtered || query ? (
            <Empty title="Nothing fits all that" action={{ label: "Clear filters", onPress: () => setFilters({ fit: false }) }}>
              {kitchenSet && filters.fit ? "We're leaving out recipes that need things your kitchen doesn't have." : "Take one filter off and look again."}
            </Empty>
          ) : featured ? null : (
            <Empty title="The stove's cold" action={{ label: "Write the first recipe", onPress: () => router.push("/new") }}>
              Got a dal you could make half asleep? Start with that.
            </Empty>
          )
        }
        ListFooterComponent={feed.isFetchingNextPage ? <ActivityIndicator color={c.ink2} style={{ margin: 16 }} /> : null}
      />
    </View>
  );
}
