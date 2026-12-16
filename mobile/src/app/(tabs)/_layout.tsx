import { useQuery } from "@tanstack/react-query";
import { NativeTabs } from "expo-router/native-tabs";

import { api } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function TabsLayout() {
  const c = useTheme();
  const { data: session } = useSession();
  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => api<{ unreadNotifications: number }>("/me"),
    enabled: Boolean(session?.user),
    refetchInterval: 60_000,
  });
  const unread = me?.unreadNotifications ?? 0;

  return (
    <NativeTabs tintColor={c.basil}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Feed</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="search">
        <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="new">
        <NativeTabs.Trigger.Label>New</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="plus.circle.fill" md="add_circle" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="activity">
        <NativeTabs.Trigger.Label>Activity</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bell.fill" md="notifications" />
        {unread ? <NativeTabs.Trigger.Badge>{unread > 99 ? "99+" : String(unread)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="me">
        <NativeTabs.Trigger.Label>You</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.crop.circle.fill" md="account_circle" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
