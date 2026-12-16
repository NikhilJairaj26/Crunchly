import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RecipeList } from "@/components/recipe-list";
import { Empty, T } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { fonts, useTheme } from "@/lib/theme";

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? c.ink : c.line,
        backgroundColor: active ? c.ink : "transparent",
      }}
    >
      <T style={{ fontFamily: fonts.semibold, fontSize: 14, color: active ? c.paper : c.ink2, textTransform: "capitalize" }}>{label}</T>
    </Pressable>
  );
}

export default function FeedScreen() {
  const c = useTheme();
  const { data: session } = useSession();
  const [tab, setTab] = useState<"explore" | "following">("explore");
  const [tag, setTag] = useState<string | null>(null);
  const tags = useQuery({ queryKey: ["tags"], queryFn: () => api<{ items: string[] }>("/tags") });

  const path = `/feed?tab=${tab}${tag ? `&tag=${encodeURIComponent(tag)}` : ""}`;

  const header = (
    <View style={{ gap: 16, marginBottom: 24 }}>
      <T variant="display" style={{ fontSize: 38, lineHeight: 38 }}>
        CrunchLy
      </T>
      {session?.user ? (
        <View style={{ flexDirection: "row", backgroundColor: c.wash, borderRadius: 999, padding: 4, alignSelf: "flex-start" }}>
          {(["explore", "following"] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t }}
              style={{ paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, backgroundColor: tab === t ? c.paper : "transparent" }}
            >
              <T style={{ fontFamily: fonts.semibold, color: tab === t ? c.ink : c.ink2 }}>{t === "explore" ? "Explore" : "Following"}</T>
            </Pressable>
          ))}
        </View>
      ) : null}
      {tab === "explore" && tags.data?.items.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -16 }}>
          <View style={{ width: 8 }} />
          <Chip label="All" active={!tag} onPress={() => setTag(null)} />
          {tags.data.items.map((t) => (
            <Chip key={t} label={t} active={tag === t} onPress={() => setTag(t)} />
          ))}
          <View style={{ width: 8 }} />
        </ScrollView>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }} edges={["top"]}>
      <RecipeList
        key={path}
        queryKey={["feed", tab, tag, session?.user?.id ?? null]}
        path={path}
        header={header}
        empty={
          tab === "following" ? (
            <Empty title="Nothing here yet" body="Recipes from people you follow show up here. Find a few cooks in Search." />
          ) : (
            <Empty title="No recipes yet" />
          )
        }
      />
    </SafeAreaView>
  );
}
