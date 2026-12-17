import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Page, RecipeCard } from "@/shared/types";
import { api } from "@/lib/api";
import { GUTTER, useTheme } from "@/lib/theme";
import { PacketLink } from "./packet";
import { Failed, Skeleton } from "./ui";

export function usePages<T>(key: readonly unknown[], path: string, enabled = true) {
  const q = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => api<Page<T>>(`${path}${pageParam ? `${path.includes("?") ? "&" : "?"}cursor=${encodeURIComponent(pageParam)}` : ""}`),
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor || undefined,
    enabled,
  });
  return { ...q, items: q.data?.pages.flatMap((p) => p.items) ?? [], more: () => q.hasNextPage && !q.isFetchingNextPage && void q.fetchNextPage() };
}

export function GridSkeleton() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} style={{ width: "48%", aspectRatio: 4 / 5 }} />
      ))}
    </View>
  );
}

/** Packets two across, loading more as you go. */
export function PacketGrid({ queryKey, path, header, empty, refreshing, onRefresh }: { queryKey: readonly unknown[]; path: string; header?: ReactElement; empty: ReactElement; refreshing: boolean; onRefresh: () => void }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const q = usePages<RecipeCard>(queryKey, path);
  return (
    <FlashList
      data={q.items}
      numColumns={2}
      keyExtractor={(r) => r.id}
      renderItem={({ item, index }) => <PacketLink dish={item} note={item.status === "published" ? undefined : item.status === "hidden" ? "Hidden after a report" : "Draft"} style={{ paddingBottom: 12, paddingLeft: index % 2 ? 6 : 0, paddingRight: index % 2 ? 0 : 6 }} />}
      ListHeaderComponent={header}
      ListEmptyComponent={q.isPending ? <GridSkeleton /> : q.isError ? <Failed error={q.error} onRetry={() => q.refetch()} /> : empty}
      ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator color={c.ink2} style={{ margin: 20 }} /> : null}
      contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 24 }}
      onEndReached={q.more}
      onEndReachedThreshold={0.6}
      refreshing={refreshing}
      onRefresh={onRefresh}
    />
  );
}
