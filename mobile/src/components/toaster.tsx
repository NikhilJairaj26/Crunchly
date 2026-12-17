import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useToast } from "@/lib/toast";
import { useTheme } from "@/lib/theme";
import { T } from "./ui";

export function Toaster() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const t = useToast();
  if (!t) return null;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 16, right: 16, bottom: insets.bottom + 72, alignItems: "center" }}>
      <View accessibilityLiveRegion="polite" style={{ backgroundColor: t.bad ? c.beet : c.ink, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 11, maxWidth: 460 }}>
        <T variant="label" size={15.5} color={c.counter}>
          {t.text}
        </T>
      </View>
    </View>
  );
}
