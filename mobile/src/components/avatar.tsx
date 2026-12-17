import { Image } from "expo-image";
import { View } from "react-native";

import { coverFor } from "@/shared/covers";
import { T } from "./ui";

/** A cook's photo, or their initials on their own colour. `ring` is the colour of the plate's rim. */
export function Avatar({ name, username, image, size = 40, ring }: { name: string; username?: string; image?: string | null; size?: number; ring?: string }) {
  const rim = ring ? { borderWidth: Math.max(2, size * 0.05), borderColor: ring } : null;
  if (image) return <Image alt="" source={image} cachePolicy="memory-disk" style={[{ width: size, height: size, borderRadius: size / 2 }, rim]} contentFit="cover" accessibilityIgnoresInvertColors />;
  const c = coverFor(username || name);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.bg, alignItems: "center", justifyContent: "center" }, rim]} importantForAccessibility="no-hide-descendants">
      <T variant="bold" color={c.fg} maxFontSizeMultiplier={1} style={{ fontSize: size * 0.38, lineHeight: size * 0.48 }}>
        {initials || "?"}
      </T>
    </View>
  );
}
