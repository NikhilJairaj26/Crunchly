import { useFocusEffect } from "expo-router";
import { router } from "expo-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { NotificationItem, Page } from "@/shared/types";
import { timeAgo } from "@/shared/format";
import { Avatar } from "@/components/avatar";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Empty, Loading, T } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { fonts, useTheme } from "@/lib/theme";

function describe(n: NotificationItem) {
  if (n.type === "follow") return "started following you";
  if (n.type === "like") return `liked ${n.recipe?.title ?? "your recipe"}`;
  if (n.type === "reply") return `replied to you on ${n.recipe?.title ?? "a recipe"}`;
  return `commented on ${n.recipe?.title ?? "your recipe"}`;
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
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }} edges={["top"]}>
      <FlatList
        data={items}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
        ListHeaderComponent={<T variant="display" style={{ marginBottom: 16 }}>Activity</T>}
        ListEmptyComponent={q.isPending ? <Loading /> : <Empty title="All quiet" body="Likes, comments and new followers show up here." />}
        renderItem={({ item: n }) => (
          <Pressable
            onPress={() => router.push(n.type === "follow" || !n.recipe ? `/user/${n.actor.username}` : `/recipe/${n.recipe.slug}`)}
            style={{ flexDirection: "row", gap: 12, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 16, backgroundColor: n.read ? "transparent" : c.saffron + "1f" }}
          >
            <Avatar name={n.actor.name} username={n.actor.username} image={n.actor.image} size={42} />
            <View style={{ flex: 1, gap: 2 }}>
              <T>
                <T style={{ fontFamily: fonts.semibold }}>{n.actor.name}</T> {describe(n)}
              </T>
              {n.excerpt ? <T variant="small" numberOfLines={2}>“{n.excerpt}”</T> : null}
              <T variant="muted">{timeAgo(n.createdAt)}</T>
            </View>
          </Pressable>
        )}
        onEndReached={() => q.hasNextPage && q.fetchNextPage()}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} tintColor={c.basil} />}
      />
    </SafeAreaView>
  );
}
