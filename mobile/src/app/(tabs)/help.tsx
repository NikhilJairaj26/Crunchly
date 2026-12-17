import { FlashList } from "@shopify/flash-list";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import type { QuestionSummary } from "@/shared/types";
import { usePages } from "@/components/lists";
import { QuestionCard } from "@/components/question-card";
import { TopBar } from "@/components/top-bar";
import { Button, Chip, Empty, Failed, RowsSkeleton, Strip, T } from "@/components/ui";
import { api } from "@/lib/api";
import { usePull, useSignedIn, useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";

const FILTERS = [
  ["recent", "Latest"],
  ["unanswered", "Needs an answer"],
  ["solved", "Solved"],
] as const;

export default function Help() {
  const c = useTheme();
  const { viewer } = useViewer();
  const signedIn = useSignedIn();
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("recent");
  const [tag, setTag] = useState<string>();
  const tags = useQuery({ queryKey: ["tags", "help"], queryFn: () => api<{ items: string[] }>("/tags?for=help"), staleTime: 600_000 }).data?.items ?? [];
  const list = usePages<QuestionSummary>(["help", viewer?.id ?? null, filter, tag], `/help?limit=20&filter=${filter}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}`);
  const pull = usePull("help", "tags");
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Kitchen help" />
      <FlashList
        data={list.items}
        keyExtractor={(q) => q.id}
        renderItem={({ item }) => <QuestionCard q={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: c.line }} />}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}
        refreshing={pull.refreshing}
        onRefresh={pull.onRefresh}
        onEndReached={list.more}
        ListHeaderComponent={
          <View style={{ gap: 14, paddingBottom: 10 }}>
            <T variant="small" size={17}>
              Watery dal, sticky rice, a lid that won&apos;t come off the cooker. Ask, and somebody will know.
            </T>
            <Button size="lg" label="Ask the kitchen" onPress={() => signedIn(() => router.push("/ask"))} />
            <Strip>
              {FILTERS.map(([k, label]) => (
                <Chip key={k} label={label} on={filter === k} onPress={() => setFilter(k)} />
              ))}
            </Strip>
            {tags.length ? (
              <Strip gap={2}>
                {tags.map((t) => (
                  <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: tag === t }} hitSlop={{ top: 4, bottom: 4 }} onPress={() => setTag(tag === t ? undefined : t)} style={{ minHeight: 36, justifyContent: "center", borderRadius: 8, paddingHorizontal: 10, backgroundColor: tag === t ? c.accent : "transparent" }}>
                    <T variant="label" color={tag === t ? c.accentInk : c.ink2}>
                      {t[0].toUpperCase() + t.slice(1)}
                    </T>
                  </Pressable>
                ))}
              </Strip>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          list.isPending ? (
            <RowsSkeleton />
          ) : list.isError ? (
            <Failed error={list.error} onRetry={() => list.refetch()} />
          ) : (
            <Empty title={filter === "unanswered" ? "All answered" : "Nothing here yet"}>{filter === "unanswered" ? "Nobody's stuck right now. Somebody will be by dinner." : "What went wrong last time you cooked? Start there."}</Empty>
          )
        }
        ListFooterComponent={list.isFetchingNextPage ? <ActivityIndicator color={c.ink2} style={{ margin: 16 }} /> : null}
      />
    </View>
  );
}
