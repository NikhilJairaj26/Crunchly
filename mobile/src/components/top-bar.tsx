import { Bell, ChatCircle, MagnifyingGlass } from "phosphor-react-native";
import { router } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppInfo, useUnread, useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";
import { Logo } from "./logo";
import { IconButton, T } from "./ui";

function Badge({ n }: { n: number }) {
  const c = useTheme();
  if (!n) return null;
  return (
    <View style={{ position: "absolute", top: 4, right: 2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: "center", justifyContent: "center", backgroundColor: c.beet, borderWidth: 1.5, borderColor: c.counter }}>
      <T variant="bold" maxFontSizeMultiplier={1} color={c.counter} style={{ fontSize: 10.5, lineHeight: 14 }}>
        {n > 99 ? "99+" : n}
      </T>
    </View>
  );
}

/** The top of every tab: where you are, then search, messages and the bell. */
export function TopBar({ title }: { title?: string }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { viewer } = useViewer();
  const unread = useUnread();
  const notice = useAppInfo()?.notice;
  return (
    <View style={{ backgroundColor: c.counter }}>
      <View style={{ paddingTop: insets.top + 4, paddingLeft: GUTTER, paddingRight: 8, paddingBottom: 4, minHeight: insets.top + 52, flexDirection: "row", alignItems: "center" }}>
        <View style={{ flex: 1 }}>
          {title ? (
            <T variant="display" size={30} accessibilityRole="header" numberOfLines={1}>
              {title}
            </T>
          ) : (
            <Logo />
          )}
        </View>
        <IconButton label="Search" onPress={() => router.push("/search")}>
          <MagnifyingGlass size={25} color={c.ink} />
        </IconButton>
        {viewer ? (
          <>
            <IconButton label={unread.messages ? `Messages, ${unread.messages} new` : "Messages"} onPress={() => router.push("/messages")}>
              <ChatCircle size={26} color={c.ink} />
              <Badge n={unread.messages} />
            </IconButton>
            <IconButton label={unread.notifications ? `Notifications, ${unread.notifications} new` : "Notifications"} onPress={() => router.push("/notifications")}>
              <Bell size={25} color={c.ink} />
              <Badge n={unread.notifications} />
            </IconButton>
          </>
        ) : null}
      </View>
      {notice ? (
        <View style={{ backgroundColor: c.haldi, paddingHorizontal: GUTTER, paddingVertical: 9 }}>
          <T variant="label" size={15} color={c.haldiInk}>
            {notice}
          </T>
        </View>
      ) : null}
    </View>
  );
}
