import { FlashList } from "@shopify/flash-list";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { BellSlash, PencilSimpleLine } from "phosphor-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { timeAgo } from "@/shared/format";
import type { ChatSummary } from "@/shared/types";
import { Avatar } from "@/components/avatar";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button, Empty, Failed, RowsSkeleton, T } from "@/components/ui";
import { api } from "@/lib/api";
import { usePull, useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";

/** Everyone you talk to. Requests sit behind their own line so strangers don't crowd your friends. */
export default function Messages() {
  const c = useTheme();
  const { viewer } = useViewer();
  const [inRequests, setInRequests] = useState(false);
  const q = useQuery({ queryKey: ["chats", viewer?.id], queryFn: () => api<{ items: ChatSummary[] }>("/messages"), enabled: Boolean(viewer), refetchInterval: 15_000 });
  const pull = usePull("chats", "unread");
  if (!viewer) return <SignInPrompt title="Talk shop" body="Log in to write to other cooks and send them recipes." />;
  const chats = q.data?.items ?? [];
  const requests = chats.filter((x) => x.request);
  const fresh = requests.filter((x) => x.unread && !x.muted).length;
  const showing = inRequests && requests.length > 0;
  return (
    <FlashList
      data={showing ? requests : chats.filter((x) => !x.request)}
      keyExtractor={(x) => x.id}
      contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 40 }}
      {...pull}
      ListHeaderComponent={
        <View style={{ gap: 10, paddingBottom: 8 }}>
          {showing ? (
            <Button variant="wash" label="All messages" onPress={() => setInRequests(false)} />
          ) : (
            <>
              <Button variant="wash" label="Write to a cook" icon={(f) => <PencilSimpleLine size={19} color={f} />} onPress={() => router.push("/search")} />
              {requests.length ? (
                <Pressable accessibilityRole="button" onPress={() => setInRequests(true)} style={{ minHeight: 50, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: c.wash, borderRadius: 12, paddingHorizontal: 15 }}>
                  <T variant="bold">{requests.length === 1 ? "1 request" : `${requests.length} requests`}</T>
                  <T variant="small" color={fresh ? c.beet : c.ink2}>
                    {fresh ? `${fresh} new` : "From cooks you don't follow"}
                  </T>
                </Pressable>
              ) : null}
            </>
          )}
        </View>
      }
      renderItem={({ item: x }) => {
        const unread = x.unread > 0;
        return (
          <Pressable accessibilityRole="link" onPress={() => router.push(`/messages/${x.with.username}`)} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 70, opacity: pressed ? 0.6 : 1 })}>
            <Avatar name={x.with.name} username={x.with.username} image={x.with.image} size={52} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <T variant="bold" numberOfLines={1} style={{ flex: 1 }}>
                  {x.with.name}
                </T>
                <T variant="small">{timeAgo(x.last.createdAt)}</T>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
                <T variant={unread ? "label" : "body"} size={16} color={unread ? c.ink : c.ink2} numberOfLines={1} style={{ flex: 1 }}>
                  {x.last.mine ? "You: " : ""}
                  {x.last.text}
                </T>
                {x.muted ? <BellSlash size={16} color={c.ink3} /> : null}
                {unread ? (
                  <View accessibilityLabel={`${x.unread} new`} style={{ minWidth: 21, borderRadius: 11, paddingHorizontal: 6, alignItems: "center", backgroundColor: x.muted ? c.wash2 : c.beet }}>
                    <T variant="bold" size={13} color={x.muted ? c.ink : c.counter} style={{ lineHeight: 21 }}>
                      {x.unread}
                    </T>
                  </View>
                ) : null}
              </View>
            </View>
          </Pressable>
        );
      }}
      ListEmptyComponent={q.isPending ? <RowsSkeleton /> : q.isError ? <Failed error={q.error} onRetry={() => q.refetch()} /> : <Empty title="No messages yet">Found a recipe somebody should see? Send it to them.</Empty>}
    />
  );
}
