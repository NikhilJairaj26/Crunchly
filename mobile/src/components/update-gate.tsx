import { Linking, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppInfo } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { APP_VERSION, isOlder } from "@/lib/updates";
import { LogoMark } from "./logo";
import { Button, T } from "./ui";

/** Shown instead of the app when this version is older than the oldest one that still works. */
export function UpdateGate({ children }: { children: React.ReactNode }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const info = useAppInfo();
  if (!info || !isOlder(APP_VERSION, info.minAppVersion)) return children;
  return (
    <View style={{ flex: 1, backgroundColor: c.counter, padding: 24, paddingTop: insets.top + 24, justifyContent: "center", gap: 16 }}>
      <LogoMark size={64} />
      <T variant="display">This version&apos;s past its best</T>
      <T variant="small" size={17.5}>
        {Platform.OS === "android" ? "Get the new one and you're back in the kitchen. Your account and recipes stay where they are." : "Update CrunchLy to carry on. Your account and recipes stay where they are."}
      </T>
      {Platform.OS === "android" ? <Button size="lg" label="Download the update" onPress={() => Linking.openURL(info.apkUrl)} /> : null}
    </View>
  );
}
