import { Image } from "expo-image";
import { View } from "react-native";

import { coverFor } from "@/shared/covers";
import { fonts } from "@/lib/theme";
import { T } from "./ui";

export function Avatar({ name, username, image, size = 40 }: { name: string; username?: string; image?: string | null; size?: number }) {
  if (image) return <Image alt="" source={image} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" accessibilityIgnoresInvertColors />;
  const c = coverFor(username || name);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.bg, alignItems: "center", justifyContent: "center" }}>
      <T style={{ color: c.fg, fontFamily: fonts.display, fontSize: size * 0.38, lineHeight: size * 0.46 }}>{initials || "?"}</T>
    </View>
  );
}
