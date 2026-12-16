import { Link } from "expo-router";
import { BookmarkSimple, Clock, NotePencil } from "phosphor-react-native";
import { Pressable, View } from "react-native";

import type { RecipeCard as Card } from "@/shared/types";
import { compactCount, formatMinutes } from "@/shared/format";
import { useLike, useSave } from "@/lib/mutations";
import { fonts, useTheme } from "@/lib/theme";
import { RULE, Ruled, StampIcon, Tape, TastedStamp } from "./paper";
import { Avatar } from "./avatar";
import { RecipeCover } from "./cover";
import { T } from "./ui";

export function Reactions({ recipe, size = 20 }: { recipe: Card; size?: number }) {
  const c = useTheme();
  const like = useLike();
  const save = useSave();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
      <Pressable
        onPress={() => like(recipe.id, !recipe.likedByMe)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={recipe.likedByMe ? "Tasted. Undo" : "Mark as tasted"}
        accessibilityState={{ selected: recipe.likedByMe }}
        style={{ flexDirection: "row", alignItems: "center", gap: 4, padding: 6 }}
      >
        <StampIcon size={size} color={recipe.likedByMe ? c.stamp : c.ink2} filled={recipe.likedByMe} />
        <T variant="small" style={{ fontFamily: "BricolageGrotesque_600SemiBold", color: recipe.likedByMe ? c.stamp : c.ink2 }}>
          {compactCount(recipe.likeCount)}
        </T>
      </Pressable>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, padding: 6 }} accessibilityLabel={`${recipe.commentCount} notes`}>
        <NotePencil size={size} color={c.ink2} />
        <T variant="small" style={{ fontFamily: "BricolageGrotesque_600SemiBold" }}>{compactCount(recipe.commentCount)}</T>
      </View>
      <Pressable
        onPress={() => save(recipe.id, !recipe.savedByMe)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={recipe.savedByMe ? "Remove from saved" : "Save recipe"}
        accessibilityState={{ selected: recipe.savedByMe }}
        style={{ padding: 6 }}
      >
        <BookmarkSimple size={size} color={recipe.savedByMe ? c.basil : c.ink2} weight={recipe.savedByMe ? "fill" : "regular"} />
      </Pressable>
    </View>
  );
}

function tilt(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return `${(((h >>> 0) % 13) - 6) / 10}deg`;
}

/** A recipe as an index card: cover on top, ruled card stock below, cuisine on tape. */
export function RecipeCardView({ recipe }: { recipe: Card }) {
  const c = useTheme();
  const time = formatMinutes(recipe.totalMinutes);
  return (
    <View
      style={{
        backgroundColor: c.cardStock,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: c.line,
        transform: [{ rotate: tilt(recipe.slug) }],
        shadowColor: "#17231a",
        shadowOpacity: 0.14,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 10 },
        elevation: 3,
      }}
    >
      {recipe.cuisine ? <Tape label={recipe.cuisine} style={{ top: -12, left: 18 }} /> : null}
      <Link href={`/recipe/${recipe.slug}`} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={recipe.title} style={{ padding: 8, paddingBottom: 0 }}>
          <RecipeCover slug={recipe.slug} title={recipe.title} coverUrl={recipe.coverUrl} style={{ aspectRatio: 5 / 4, borderRadius: 3 }} />
        </Pressable>
      </Link>
      {recipe.likedByMe ? <TastedStamp width={92} style={{ right: 4, top: "54%" }} /> : null}
      <Ruled style={{ borderBottomLeftRadius: 6, borderBottomRightRadius: 6, paddingTop: 8, paddingBottom: 4, paddingRight: 12 }}>
        {recipe.status === "draft" ? <T style={{ fontFamily: fonts.hand, color: c.beet, lineHeight: RULE }}>Draft, only you can see this</T> : null}
        {recipe.coverUrl ? (
          <T variant="title" style={{ lineHeight: RULE, fontSize: 20 }}>
            {recipe.title}
          </T>
        ) : recipe.summary ? (
          <T numberOfLines={2} style={{ lineHeight: RULE, fontSize: 15, color: c.ink2, paddingRight: 40 }}>
            {recipe.summary}
          </T>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, height: RULE }}>
          {time ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Clock size={15} color={c.ink3} />
              <T variant="small">{time}</T>
            </View>
          ) : null}
          <T variant="small" style={{ textTransform: "capitalize" }}>
            {recipe.difficulty}
          </T>
        </View>
        <Link href={`/user/${recipe.author.username}`} asChild>
          <Pressable style={{ flexDirection: "row", alignItems: "center", gap: 8, height: RULE }} accessibilityRole="link">
            <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={20} />
            <T numberOfLines={1} style={{ fontFamily: fonts.hand, fontSize: 16, lineHeight: RULE }}>
              from {recipe.author.name}
            </T>
          </Pressable>
        </Link>
        {recipe.status === "published" ? (
          <View style={{ marginLeft: -6, height: RULE + 6, justifyContent: "center" }}>
            <Reactions recipe={recipe} />
          </View>
        ) : null}
      </Ruled>
    </View>
  );
}
