import { router, useFocusEffect } from "expo-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { NotificationItem, Page } from "@/shared/types";
import { timeAgo } from "@/shared/format";
import { Avatar } from "@/components/avatar";
import { TicketEdge } from "@/components/paper";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Empty, Loading, T } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { fonts, useTheme } from "@/lib/theme";

const LABEL = { like: "Tasted", save: "Saved", message: "Message", comment: "Note", reply: "Reply", follow: "New regular", made: "Cooked it", answer: "Answer", solved: "It worked" } as const;

function describe(n: NotificationItem) {
  if (n.type === "follow") return "follows your kitchen now";
  if (n.type === "like") return `stamped ${n.recipe?.title ?? "your recipe"} as tasted`;
  if (n.type === "reply") return `replied to you on ${n.recipe?.title ?? "a recipe"}`;
  if (n.type === "made") return `cooked your ${n.recipe?.title ?? "recipe"}`;
  if (n.type === "save") return `saved your ${n.recipe?.title ?? "recipe"}`;
  if (n.type === "message") return "sent you a message";
  if (n.type === "answer") return `answered "${n.question?.title ?? "your question"}"`;
  if (n.type === "solved") return `marked your answer as what worked`;
  return `left a note on ${n.recipe?.title ?? "your recipe"}`;
}

export default function ActivityScreen() {
  const c = useTheme();
  const qc = useQueryClient();
  const { data: session, isPending } = useSession();
  const q = useInfiniteQuery({
    queryKey: ["notifications"],
    enabled: Boolean(session?.user),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => api<Page<NotificationItem> & { unread: number }>(`/notifications${pageParam ? `?cursor=${pageParam}` : ""}`),
    getNextPageParam: (p) => p.nextCursor,
  });

  // Seeing the list marks everything read.
  useFocusEffect(
    useCallback(() => {
      if (!session?.user) return;
      api("/notifications/read", { method: "POST", json: {} })
        .then(() => qc.invalidateQueries({ queryKey: ["me"] }))
        .catch(() => {});
    }, [session?.user, qc]),
  );

  if (isPending) return <Loading />;
  if (!session?.user) return <SignInPrompt title="Activity" body="Likes, comments and new followers show up here once you join." />;

  const items = q.data?.pages.flatMap((p) => p.items) ?? [];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.wash }} edges={["top"]}>
      <FlatList
        data={items}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
        ListHeaderComponent={<T variant="display" style={{ marginBottom: 16 }}>Activity</T>}
        ListEmptyComponent={q.isPending ? <Loading /> : <Empty title="No tickets yet" body="When someone tastes your recipe, leaves a note or follows you, it lands here." />}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        renderItem={({ item: n }) => (
          <Pressable
            onPress={() => router.push(n.type === "follow" || !n.recipe ? `/user/${n.actor.username}` : `/recipe/${n.recipe.slug}`)}
            style={{ shadowColor: "#17231a", shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}
          >
            <TicketEdge />
            <View style={{ backgroundColor: c.cardStock, paddingHorizontal: 16, paddingVertical: 10, gap: 10 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderStyle: "dashed", borderColor: c.line, paddingBottom: 6 }}>
                <T style={{ fontFamily: fonts.hand, fontSize: 18, color: n.read ? c.ink2 : c.stamp }}>{LABEL[n.type]}</T>
                <T variant="muted">{timeAgo(n.createdAt)}</T>
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Avatar name={n.actor.name} username={n.actor.username} image={n.actor.image} size={40} />
                <View style={{ flex: 1, gap: 4 }}>
                  <T>
                    <T style={{ fontFamily: fonts.semibold }}>{n.actor.name}</T> {describe(n)}
                  </T>
                  {n.excerpt ? (
                    <T numberOfLines={2} style={{ fontFamily: fonts.hand, fontSize: 17, color: c.ink2 }}>
                      “{n.excerpt}”
                    </T>
                  ) : null}
                </View>
              </View>
            </View>
            <TicketEdge flip />
          </Pressable>
        )}
        onEndReached={() => q.hasNextPage && q.fetchNextPage()}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} tintColor={c.basil} />}
      />
    </SafeAreaView>
  );
}
