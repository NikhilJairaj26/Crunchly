import { FlashList } from "@shopify/flash-list";
import { Stack, useLocalSearchParams } from "expo-router";

import type { UserSummary } from "@/shared/types";
import { usePages } from "@/components/lists";
import { Empty, Failed, RowsSkeleton } from "@/components/ui";
import { UserRow } from "@/components/user-row";
import { usePull, useViewer } from "@/lib/hooks";
import { GUTTER } from "@/lib/theme";

/** Followers, or the cooks someone follows. */
export default function Connections() {
  const { username, list } = useLocalSearchParams<{ username: string; list: string }>();
  const kind = list === "following" ? "following" : "followers";
  const { viewer } = useViewer();
  const q = usePages<UserSummary & { isFollowing: boolean }>(["connections", username, kind, viewer?.id ?? null], `/users/${username}/${kind}?limit=30`);
  const pull = usePull("connections");
  return (
    <>
      <Stack.Screen options={{ title: kind === "followers" ? "Followers" : "Following" }} />
      <FlashList
        data={q.items}
        keyExtractor={(u) => u.id}
        renderItem={({ item }) => <UserRow user={item} follow />}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 40 }}
        onEndReached={q.more}
        {...pull}
        ListEmptyComponent={q.isPending ? <RowsSkeleton /> : q.isError ? <Failed error={q.error} onRetry={() => q.refetch()} /> : <Empty title={kind === "followers" ? "No followers yet" : "Not following anyone yet"} />}
      />
    </>
  );
}
