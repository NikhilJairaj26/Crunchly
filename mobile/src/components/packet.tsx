import { CookingPot } from "phosphor-react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";

import { bigTime, formatMinutes } from "@/shared/format";
import { dishColour } from "@/shared/covers";
import { rupees } from "@/shared/kitchen";
import type { RecipeCard } from "@/shared/types";
import { useTheme } from "@/lib/theme";
import { T } from "./ui";

export type Dish = Pick<RecipeCard, "slug" | "title" | "coverUrl" | "totalMinutes" | "costPerServing" | "servings">;

/** The minutes, set huge. The first thing you want to know. */
export function BigMinutes({ minutes, color, size = 52, right }: { minutes: number; color: string; size?: number; right?: boolean }) {
  const { n, unit } = bigTime(minutes);
  return (
    <View style={{ alignItems: right ? "flex-end" : "flex-start" }} accessible accessibilityLabel={`${n} ${unit}`}>
      <T variant="display" color={color} size={size} maxFontSizeMultiplier={1} style={{ letterSpacing: -size * 0.07, lineHeight: size }}>
        {n}
      </T>
      <T variant="bold" color={color} size={14} style={{ marginTop: -2 }}>
        {unit}
      </T>
    </View>
  );
}

export const recipePath = (slug: string) => ({ pathname: "/recipe/[slug]" as const, params: { slug } });

/**
 * A dish as a packet: its photo on top of a label in its own colour. With no photo the label is the whole
 * packet, with the name set big. "lg" is a post in the feed; "sm" sits in grids.
 */
export function Packet({ dish, size = "sm", style }: { dish: Dish; size?: "sm" | "lg"; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  const { bg, fg } = dishColour(dish.title, dish.slug);
  const long = dish.title.length > 26;
  const photo = dish.coverUrl ? <Image alt="" source={dish.coverUrl} recyclingKey={dish.slug} cachePolicy="memory-disk" transition={150} contentFit="cover" style={[{ backgroundColor: c.wash }, size === "lg" ? { aspectRatio: 1 } : { flex: 1 }]} /> : null;

  if (size === "lg") {
    const money = dish.costPerServing ? `${rupees(dish.costPerServing)} a plate` : null;
    return (
      <View style={[{ borderRadius: 18, overflow: "hidden", backgroundColor: bg }, style]}>
        {photo}
        <View style={[{ padding: 18, gap: 16 }, photo ? { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" } : { aspectRatio: 5 / 4, justifyContent: "space-between" }]}>
          <View style={photo ? { flex: 1 } : null}>
            <T variant="display" color={fg} size={photo ? 29 : long ? 42 : 54}>
              {dish.title}
            </T>
            <T variant="label" color={fg} size={15} style={{ marginTop: 6 }}>
              {[money, `serves ${dish.servings}`].filter(Boolean).join(", ")}
            </T>
          </View>
          {dish.totalMinutes ? <BigMinutes minutes={dish.totalMinutes} color={fg} right={Boolean(photo)} /> : null}
        </View>
      </View>
    );
  }
  return (
    <View style={[{ borderRadius: 16, overflow: "hidden", backgroundColor: bg, aspectRatio: 4 / 5 }, style]}>
      {photo}
      <View style={[{ padding: 11, gap: 5 }, photo ? null : { flex: 1, justifyContent: "space-between" }]}>
        <T variant="title" color={fg} size={photo ? 17 : long ? 21 : 27} numberOfLines={photo ? 2 : 5} maxFontSizeMultiplier={1.1}>
          {dish.title}
        </T>
        <T variant="label" color={fg} size={13.5} numberOfLines={1} maxFontSizeMultiplier={1.1}>
          {[formatMinutes(dish.totalMinutes), dish.costPerServing ? rupees(dish.costPerServing) : null].filter(Boolean).join(", ")}
        </T>
      </View>
    </View>
  );
}

/** A small packet that opens its recipe. */
export function PacketLink({ dish, style, children, note }: { dish: Dish; style?: StyleProp<ViewStyle>; children?: React.ReactNode; note?: string }) {
  return (
    <Pressable onPress={() => router.push(recipePath(dish.slug))} accessibilityRole="link" accessibilityLabel={[dish.title, formatMinutes(dish.totalMinutes), note].filter(Boolean).join(", ")} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, style]}>
      <Packet dish={dish} />
      {children}
    </Pressable>
  );
}

/** One line with a dish on it: a swatch of its packet, its name and how long it takes. */
export function MiniRecipe({ dish, onPress }: { dish: Pick<Dish, "slug" | "title" | "coverUrl"> & { totalMinutes?: number | null }; onPress?: () => void }) {
  const { bg, fg } = dishColour(dish.title, dish.slug);
  return (
    <Pressable onPress={onPress ?? (() => router.push(recipePath(dish.slug)))} accessibilityRole="link" style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", borderRadius: 14, overflow: "hidden", backgroundColor: bg, minHeight: 64, opacity: pressed ? 0.85 : 1 })}>
      {dish.coverUrl ? <Image alt="" source={dish.coverUrl} cachePolicy="memory-disk" contentFit="cover" style={{ width: 64, alignSelf: "stretch" }} /> : null}
      <View style={{ flex: 1, padding: 12 }}>
        <T variant="title" color={fg} size={17} numberOfLines={2}>
          {dish.title}
        </T>
        {dish.totalMinutes ? (
          <T variant="label" color={fg} size={13.5} style={{ marginTop: 2 }}>
            {formatMinutes(dish.totalMinutes)}
          </T>
        ) : null}
      </View>
    </Pressable>
  );
}

export function MadeItTag() {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: c.haldi, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}>
      <CookingPot size={14} color={c.haldiInk} weight="fill" />
      <T variant="bold" size={13} color={c.haldiInk} style={{ lineHeight: 17 }}>
        Made it
      </T>
    </View>
  );
}
