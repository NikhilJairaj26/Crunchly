import { BookmarkSimple, CookingPot, NotePencil, PaperPlaneTilt } from "phosphor-react-native";
import { router } from "expo-router";
import { memo } from "react";
import { Pressable, Share, View } from "react-native";

import { compactCount, whenInWords } from "@/shared/format";
import type { RecipeCard } from "@/shared/types";
import { API_URL } from "@/lib/config";
import { useViewer } from "@/lib/hooks";
import { useSave, useTaste } from "@/lib/mutations";
import { openSheet } from "@/lib/sheets";
import { useTheme } from "@/lib/theme";
import { Avatar } from "./avatar";
import { SpoonIcon } from "./icons";
import { Packet, recipePath } from "./packet";
import { T } from "./ui";

export const recipeLink = (r: { title: string; slug: string }) => `${r.title} on CrunchLy ${API_URL}/r/${r.slug}`;

/** Signed in, it goes to a cook here first. Signed out, the phone's own share menu. */
export function useShareRecipe() {
  const { viewer } = useViewer();
  return (r: RecipeCard) => (viewer ? openSheet({ kind: "send", what: { recipeId: r.id }, title: r.title, link: recipeLink(r) }) : void Share.share({ message: recipeLink(r) }));
}

function Action({ label, onPress, children, count, color, selected }: { label: string; onPress: () => void; children: React.ReactNode; count?: number; color?: string; selected?: boolean }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => ({ minWidth: 44, height: 46, paddingHorizontal: 7, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, borderRadius: 10, backgroundColor: pressed ? c.wash : "transparent" })}>
      {children}
      {count !== undefined ? (
        <T variant="bold" size={16} color={color}>
          {compactCount(count)}
        </T>
      ) : null}
    </Pressable>
  );
}

/** Tasted, notes, made it, send and save: the row under every dish. */
export function Reactions({ recipe: r, onNotes, onMade }: { recipe: RecipeCard; onNotes?: () => void; onMade?: () => void }) {
  const c = useTheme();
  const taste = useTaste();
  const save = useSave();
  const share = useShareRecipe();
  const open = () => router.push(recipePath(r.slug));
  const spoon = r.likedByMe ? c.accentText : c.ink;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginHorizontal: -8 }}>
      <Action label={r.likedByMe ? `Tasted. ${r.likeCount} cooks tasted this. Undo` : `Mark as tasted. ${r.likeCount} cooks tasted this`} selected={r.likedByMe} count={r.likeCount} color={spoon} onPress={() => taste(r)}>
        <SpoonIcon color={spoon} filled={r.likedByMe} />
      </Action>
      <Action label={`${r.commentCount} notes`} count={r.commentCount} onPress={onNotes ?? open}>
        <NotePencil size={25} color={c.ink} />
      </Action>
      <Action label={`${r.madeCount} cooks made it`} count={r.madeCount} onPress={onMade ?? open}>
        <CookingPot size={25} color={c.ink} />
      </Action>
      <View style={{ flex: 1 }} />
      <Action label="Send or share" onPress={() => share(r)}>
        <PaperPlaneTilt size={25} color={c.ink} />
      </Action>
      <Action label={r.savedByMe ? "Saved. Pick a shelf" : "Save to your Recipe box"} selected={r.savedByMe} onPress={() => save(r)}>
        <BookmarkSimple size={25} color={c.ink} weight={r.savedByMe ? "fill" : "regular"} />
      </Action>
    </View>
  );
}

/** A dish in the feed: who cooked it, the packet, what you can do with it, and the cook's own words. */
export const RecipePost = memo(function RecipePost({ recipe: r }: { recipe: RecipeCard }) {
  const where = [r.publishedAt ? whenInWords(r.publishedAt) : null, r.cuisine].filter(Boolean).join(", ");
  return (
    <View>
      <Pressable accessibilityRole="link" onPress={() => router.push(`/user/${r.author.username}`)} style={{ flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 10, minHeight: 44 }}>
        <Avatar name={r.author.name} username={r.author.username} image={r.author.image} size={42} />
        <View style={{ flex: 1 }}>
          <T variant="bold" numberOfLines={1}>
            {r.author.name}
          </T>
          <T variant="small" numberOfLines={1} style={{ lineHeight: 18 }}>
            {where || `@${r.author.username}`}
          </T>
        </View>
      </Pressable>
      <Pressable accessibilityRole="link" accessibilityLabel={r.title} onPress={() => router.push(recipePath(r.slug))} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
        <Packet dish={r} size="lg" />
      </Pressable>
      <Reactions recipe={r} />
      {r.summary ? <T numberOfLines={3}>{r.summary}</T> : null}
    </View>
  );
});
