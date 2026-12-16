import { Link } from "expo-router";
import { BookmarkSimple, ChatCircle, Clock, Heart } from "phosphor-react-native";
import { Pressable, View } from "react-native";

import type { RecipeCard as Card } from "@/shared/types";
import { compactCount, formatMinutes } from "@/shared/format";
import { useLike, useSave } from "@/lib/mutations";
import { useTheme } from "@/lib/theme";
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
        accessibilityLabel={recipe.likedByMe ? "Unlike" : "Like"}
        accessibilityState={{ selected: recipe.likedByMe }}
        style={{ flexDirection: "row", alignItems: "center", gap: 4, padding: 6 }}
      >
        <Heart size={size} color={recipe.likedByMe ? c.beet : c.ink2} weight={recipe.likedByMe ? "fill" : "regular"} />
        <T variant="small" style={{ fontFamily: "BricolageGrotesque_600SemiBold", color: recipe.likedByMe ? c.beet : c.ink2 }}>
          {compactCount(recipe.likeCount)}
        </T>
      </Pressable>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, padding: 6 }} accessibilityLabel={`${recipe.commentCount} comments`}>
        <ChatCircle size={size} color={c.ink2} />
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

/** Full-width card for the feed: a phone has room for one strong image per row. */
export function RecipeCardView({ recipe }: { recipe: Card }) {
  const c = useTheme();
  const time = formatMinutes(recipe.totalMinutes);
  return (
    <View style={{ gap: 10 }}>
      <Link href={`/recipe/${recipe.slug}`} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={recipe.title}>
          <RecipeCover slug={recipe.slug} title={recipe.title} coverUrl={recipe.coverUrl} cuisine={recipe.cuisine} style={{ aspectRatio: 5 / 4 }} />
        </Pressable>
      </Link>
      <View style={{ gap: 4 }}>
        <T variant="title">{recipe.title}</T>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          {time ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Clock size={16} color={c.ink3} />
              <T variant="small">{time}</T>
            </View>
          ) : null}
          <T variant="small" style={{ textTransform: "capitalize" }}>
            {recipe.difficulty}
          </T>
          {recipe.status === "draft" ? (
            <T variant="small" style={{ backgroundColor: c.saffron + "55", paddingHorizontal: 8, borderRadius: 999, overflow: "hidden" }}>
              Draft
            </T>
          ) : null}
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Link href={`/user/${recipe.author.username}`} asChild>
          <Pressable style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 }} accessibilityRole="link">
            <Avatar name={recipe.author.name} username={recipe.author.username} image={recipe.author.image} size={28} />
            <T variant="small" numberOfLines={1}>
              {recipe.author.name}
            </T>
          </Pressable>
        </Link>
        {recipe.status === "published" ? <Reactions recipe={recipe} /> : null}
      </View>
    </View>
  );
}
