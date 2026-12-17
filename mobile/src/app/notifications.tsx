import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { router, type Href } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import { timeAgo } from "@/shared/format";
import { GROUP_KEYS, NOTIFICATION_GROUPS, stackNotifications, whatHappened, whoDid, type NotificationGroup, type NotificationStack } from "@/shared/notifications";
import type { NotificationItem } from "@/shared/types";
import { Avatar } from "@/components/avatar";
import { usePages } from "@/components/lists";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button, Chip, Empty, Failed, RowsSkeleton, Strip, T } from "@/components/ui";
import { api } from "@/lib/api";
import { usePull, useUnread, useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";

const EMPTY: Record<NotificationGroup | "all", [string, string]> = {
  all: ["All quiet", "When someone tastes your food or leaves a note, you'll hear about it here."],
  recipes: ["Nobody's been at your food yet", "Tastes, saves and notes on your recipes turn up here."],
  help: ["No answers yet", "Ask something in Kitchen help and the replies land here."],
  messages: ["No new messages", "When a cook writes to you, it shows up here."],
  people: ["No new faces", "You'll see it here when someone follows you."],
};

function hrefFor({ type, latest: n }: NotificationStack): Href {
  if (type === "message") return `/messages/${n.actor.username}`;
  if (n.question) return `/question/${n.question.id}`;
  if (type === "follow" || !n.recipe) return `/user/${n.actor.username}`;
  return { pathname: "/recipe/[slug]", params: { slug: n.recipe.slug } };
}

type Row = string | NotificationStack;

export default function Notifications() {
  const c = useTheme();
  const qc = useQueryClient();
  const { viewer } = useViewer();
  const unread = useUnread().notifications;
  const [group, setGroup] = useState<NotificationGroup | "all">("all");
  const q = usePages<NotificationItem>(["notifications", viewer?.id, group], `/notifications?limit=40${group === "all" ? "" : `&group=${group}`}`, Boolean(viewer));
  const pull = usePull("notifications", "unread");
  const rows = useMemo(() => stackNotifications(q.items).flatMap((s): Row[] => [s.label, ...s.stacks]), [q.items]);

  async function read(ids?: string[]) {
    await api("/notifications/read", { method: "POST", json: ids ? { ids: ids.slice(0, 100) } : {} }).catch(() => {});
    qc.invalidateQueries({ queryKey: ["notifications"] });
    qc.invalidateQueries({ queryKey: ["unread"] });
  }

  if (!viewer) return <SignInPrompt title="All quiet" body="Log in to hear when someone tastes your food or answers your question." />;
  return (
    <FlashList
      data={rows}
      keyExtractor={(r) => (typeof r === "string" ? r : r.key)}
      getItemType={(r) => (typeof r === "string" ? "label" : "row")}
      contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 40 }}
      onEndReached={q.more}
      {...pull}
      ListHeaderComponent={
        <View style={{ gap: 10, paddingBottom: 6 }}>
          <Strip>
            {(["all", ...GROUP_KEYS] as const).map((k) => (
              <Chip key={k} label={k === "all" ? "All" : NOTIFICATION_GROUPS[k].label} on={group === k} onPress={() => setGroup(k)} />
            ))}
          </Strip>
          {unread ? (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <T variant="small">{unread} new</T>
              <Button size="sm" variant="ghost" label="Mark all read" onPress={() => read()} style={{ marginRight: -13 }} />
            </View>
          ) : null}
        </View>
      }
      renderItem={({ item }) => {
        if (typeof item === "string")
          return (
            <T variant="title" size={21} style={{ paddingTop: 12, paddingBottom: 4 }}>
              {item}
            </T>
          );
        const { verb, target } = whatHappened(item);
        const n = item.latest;
        return (
          <Pressable
            accessibilityRole="link"
            onPress={() => {
              if (!item.read) void read(item.ids);
              router.push(hrefFor(item));
            }}
            style={({ pressed }) => ({ flexDirection: "row", gap: 12, paddingVertical: 11, opacity: pressed ? 0.6 : 1 })}
          >
            <Avatar name={n.actor.name} username={n.actor.username} image={n.actor.image} size={44} />
            <View style={{ flex: 1 }}>
              <T>
                <T variant="bold">{whoDid(item.actors)}</T> {verb} {target ? <T variant="bold">{target}</T> : null}
              </T>
              {n.excerpt ? (
                <T variant="small" size={15.5} numberOfLines={2}>
                  {n.excerpt}
                </T>
              ) : null}
              <T variant="small">{timeAgo(n.createdAt)}</T>
            </View>
            {item.read ? null : <View accessibilityLabel="New" style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.beet, marginTop: 8 }} />}
          </Pressable>
        );
      }}
      ListEmptyComponent={q.isPending ? <RowsSkeleton /> : q.isError ? <Failed error={q.error} onRetry={() => q.refetch()} /> : <Empty title={EMPTY[group][0]}>{EMPTY[group][1]}</Empty>}
    />
  );
}
