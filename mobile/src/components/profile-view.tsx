import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { GearSix, MapPin } from "phosphor-react-native";
import { useState } from "react";
import { ActionSheetIOS, Alert, Linking, Platform, Pressable, View } from "react-native";

import type { Profile } from "@/shared/types";
import { compactCount } from "@/shared/format";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { fonts, useTheme } from "@/lib/theme";
import { Avatar } from "./avatar";
import { RecipeList } from "./recipe-list";
import { Button, Empty, Loading, T } from "./ui";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View>
      <T variant="muted">{label}</T>
      <T variant="title">{compactCount(value)}</T>
    </View>
  );
}

export function ProfileView({ username }: { username: string }) {
  const c = useTheme();
  const qc = useQueryClient();
  const { data: session } = useSession();
  const [tab, setTab] = useState<"recipes" | "saved">("recipes");
  const profile = useQuery({ queryKey: ["profile", username], queryFn: () => api<Profile>(`/users/${username}`) });

  const follow = useMutation({
    mutationFn: (next: boolean) => api(`/users/${username}/follow`, { method: next ? "PUT" : "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile", username] }),
  });
  const block = useMutation({
    mutationFn: (next: boolean) => api(`/users/${username}/block`, { method: next ? "PUT" : "DELETE" }),
    onSuccess: () => qc.invalidateQueries(),
  });

  if (profile.isPending) return <Loading />;
  if (!profile.data) return <Empty title="Cook not found" body="This profile doesn't exist or isn't available." />;
  const p = profile.data;

  function moreOptions() {
    const blockLabel = p.isBlocked ? "Unblock" : "Block";
    const run = (i: number) => {
      if (i === 0)
        Alert.alert(`${blockLabel} ${p.name}?`, p.isBlocked ? "They'll be able to see your recipes again." : "They won't see your recipes or be able to follow you. They aren't told.", [
          { text: "Cancel", style: "cancel" },
          { text: blockLabel, style: "destructive", onPress: () => block.mutate(!p.isBlocked) },
        ]);
      if (i === 1)
        api("/reports", { method: "POST", json: { targetType: "user", targetId: p.id, reason: "Reported from the app" } })
          .then(() => Alert.alert("Thanks", "We'll take a look."))
          .catch(() => {});
    };
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions({ options: [blockLabel, "Report profile", "Cancel"], cancelButtonIndex: 2, destructiveButtonIndex: 0 }, run);
    } else {
      Alert.alert(p.name, undefined, [
        { text: blockLabel, onPress: () => run(0) },
        { text: "Report profile", onPress: () => run(1) },
        { text: "Cancel", style: "cancel" },
      ]);
    }
  }

  const header = (
    <View style={{ gap: 16, marginBottom: 28 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <Avatar name={p.name} username={p.username} image={p.image} size={84} />
        <View style={{ flex: 1 }}>
          <T variant="display" style={{ fontSize: 30, lineHeight: 32 }} numberOfLines={2}>
            {p.name}
          </T>
          <T variant="muted">@{p.username}</T>
          {p.followsMe ? <T variant="muted">Follows you</T> : null}
        </View>
        {p.isMe ? (
          <Pressable onPress={() => router.push("/settings")} accessibilityLabel="Settings" hitSlop={10}>
            <GearSix size={26} color={c.ink2} />
          </Pressable>
        ) : null}
      </View>
      {p.bio ? <T>{p.bio}</T> : null}
      {p.location || p.website ? (
        <View style={{ flexDirection: "row", gap: 16, flexWrap: "wrap" }}>
          {p.location ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <MapPin size={16} color={c.ink3} />
              <T variant="small">{p.location}</T>
            </View>
          ) : null}
          {p.website ? (
            <Pressable onPress={() => Linking.openURL(p.website!)} accessibilityRole="link">
              <T variant="small" style={{ color: c.basil, fontFamily: fonts.semibold }}>
                {p.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </T>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <View style={{ flexDirection: "row", gap: 28 }}>
        <Stat label="Recipes" value={p.recipeCount} />
        <Stat label="Followers" value={p.followerCount} />
        <Stat label="Following" value={p.followingCount} />
      </View>
      {!p.isMe && session?.user ? (
        <View style={{ flexDirection: "row", gap: 10 }}>
          {!p.isBlocked ? (
            <Button
              label={p.isFollowing ? "Following" : "Follow"}
              variant={p.isFollowing ? "outline" : "primary"}
              pending={follow.isPending}
              onPress={() => follow.mutate(!p.isFollowing)}
              style={{ flex: 1 }}
            />
          ) : null}
          <Button label="More" variant="outline" onPress={moreOptions} />
        </View>
      ) : null}
      {p.isMe ? (
        <View style={{ flexDirection: "row", backgroundColor: c.wash, borderRadius: 999, padding: 4, alignSelf: "flex-start" }}>
          {(["recipes", "saved"] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t }}
              style={{ paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, backgroundColor: tab === t ? c.paper : "transparent" }}
            >
              <T style={{ fontFamily: fonts.semibold, color: tab === t ? c.ink : c.ink2 }}>{t === "recipes" ? "Recipes" : "Saved"}</T>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );

  if (p.isBlocked) {
    return (
      <View style={{ padding: 16 }}>
        {header}
        <Empty title={`You blocked ${p.name}`} body="Unblock them from More to see their recipes." />
      </View>
    );
  }

  const saved = p.isMe && tab === "saved";
  return (
    <RecipeList
      key={saved ? "saved" : "recipes"}
      queryKey={saved ? ["saved"] : ["user-recipes", p.username]}
      path={saved ? "/me/saved" : `/users/${p.username}/recipes`}
      header={header}
      empty={
        saved ? (
          <Empty title="Nothing saved yet" body="Tap the bookmark on any recipe. Saved recipes open even without signal." />
        ) : p.isMe ? (
          <Empty title="Your first recipe goes here" body="Start with the thing people always ask you to make." action={<Button label="Write a recipe" onPress={() => router.push("/new")} />} />
        ) : (
          <Empty title="No recipes yet" />
        )
      }
    />
  );
}
