import { Image } from "expo-image";
import { useState } from "react";
import { View, type ViewStyle } from "react-native";

import { coverFor } from "@/shared/covers";
import { fonts } from "@/lib/theme";
import { T } from "./ui";

/** Photo cover, or the title set big on a colour picked from the slug (same as the web app). */
export function RecipeCover({ slug, title, coverUrl, cuisine, style }: { slug: string; title: string; coverUrl: string | null; cuisine?: string | null; style?: ViewStyle }) {
  const [width, setWidth] = useState(0);
  if (coverUrl) {
    return (
      <View style={[{ overflow: "hidden", borderRadius: 22 }, style]}>
        <Image alt="" source={coverUrl} style={{ flex: 1 }} contentFit="cover" transition={150} accessibilityIgnoresInvertColors />
      </View>
    );
  }
  const c = coverFor(slug);
  const n = title.length;
  const ratio = n < 14 ? 0.19 : n < 24 ? 0.15 : n < 36 ? 0.125 : 0.105;
  const size = Math.max(14, width * ratio);
  const pad = width * 0.07;
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ overflow: "hidden", borderRadius: 22, backgroundColor: c.bg }, style]}
      accessible={false}
    >
      <View
        style={{
          position: "absolute",
          right: -width * 0.16,
          bottom: -width * 0.16,
          width: width * 0.62,
          height: width * 0.62,
          borderRadius: width,
          borderWidth: width * 0.04,
          borderColor: c.fg,
          opacity: 0.15,
        }}
      />
      {width > 0 ? (
        <View style={{ flex: 1, padding: pad, justifyContent: "space-between" }}>
          <T style={{ color: c.fg, fontFamily: fonts.display, fontSize: size, lineHeight: size * 0.95, letterSpacing: -size * 0.03 }}>{title}</T>
          {cuisine ? <T style={{ color: c.fg, opacity: 0.8, fontFamily: fonts.semibold, fontSize: Math.max(11, width * 0.045) }}>{cuisine}</T> : null}
        </View>
      ) : null}
    </View>
  );
}
