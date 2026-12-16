import { useInfiniteQuery } from "@tanstack/react-query";
import { FlatList, RefreshControl, View } from "react-native";

import type { Page, RecipeCard } from "@/shared/types";
import { api } from "@/lib/api";
import { useTheme } from "@/lib/theme";
import { RecipeCardView } from "./recipe-card";
import { Loading, T } from "./ui";

type Props = {
  queryKey: readonly unknown[];
  path: string;
  header?: React.ReactElement;
  empty?: React.ReactElement;
  enabled?: boolean;
};

/** Infinite, pull-to-refresh recipe list backed by a cursor-paginated endpoint. */
export function RecipeList({ queryKey, path, header, empty, enabled = true }: Props) {
  const c = useTheme();
  const q = useInfiniteQuery({
    queryKey,
    enabled,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => {
      const sep = path.includes("?") ? "&" : "?";
      return api<Page<RecipeCard>>(pageParam ? `${path}${sep}cursor=${encodeURIComponent(pageParam)}` : path);
    },
    getNextPageParam: (last) => last.nextCursor,
  });

  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <FlatList
      data={items}
      keyExtractor={(r) => r.id}
      renderItem={({ item }) => <RecipeCardView recipe={item} />}
      ItemSeparatorComponent={() => <View style={{ height: 40 }} />}
      contentContainerStyle={{ padding: 18, paddingTop: 12, paddingBottom: 56 }}
      ListHeaderComponent={header}
      ListEmptyComponent={q.isPending ? <Loading /> : q.isError ? <T variant="small">{(q.error as Error).message}</T> : empty}
      onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
      onEndReachedThreshold={0.6}
      ListFooterComponent={q.isFetchingNextPage ? <Loading /> : undefined}
      refreshControl={<RefreshControl refreshing={q.isRefetching && !q.isFetchingNextPage} onRefresh={() => void q.refetch()} tintColor={c.basil} />}
      contentInsetAdjustmentBehavior="automatic"
    />
  );
}
