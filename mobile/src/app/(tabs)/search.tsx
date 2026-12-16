import { useQuery } from "@tanstack/react-query";
import { MagnifyingGlass } from "phosphor-react-native";
import { useEffect, useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { RecipeCard, UserSummary } from "@/shared/types";
import { RecipeCardView } from "@/components/recipe-card";
import { UserRow } from "@/components/user-row";
import { Empty, Loading, T } from "@/components/ui";
import { api } from "@/lib/api";
import { fonts, useTheme } from "@/lib/theme";

export default function SearchScreen() {
  const c = useTheme();
  const [text, setText] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text]);

  const results = useQuery({
    queryKey: ["search", q],
    queryFn: () => api<{ recipes: RecipeCard[]; users: UserSummary[] }>(`/search?q=${encodeURIComponent(q)}`),
    enabled: q.length >= 2,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }} edges={["top"]}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.wash, borderRadius: 999, paddingHorizontal: 16, height: 52 }}>
          <MagnifyingGlass size={22} color={c.ink3} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Dishes, ingredients, cooks"
            placeholderTextColor={c.ink3}
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search"
            style={{ flex: 1, fontFamily: fonts.regular, fontSize: 17, color: c.ink }}
          />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 32, paddingBottom: 48 }} keyboardDismissMode="on-drag">
        {q.length < 2 ? (
          <T variant="small">Try an ingredient you have, like coconut or paneer.</T>
        ) : results.isPending ? (
          <Loading />
        ) : results.data && !results.data.recipes.length && !results.data.users.length ? (
          <Empty title={`Nothing for “${q}”`} body="Try a different word or an ingredient." />
        ) : (
          <>
            {results.data?.users.length ? (
              <View style={{ gap: 14 }}>
                <T variant="title">Cooks</T>
                {results.data.users.map((u) => (
                  <UserRow key={u.id} user={u} />
                ))}
              </View>
            ) : null}
            {results.data?.recipes.length ? (
              <View style={{ gap: 28 }}>
                <T variant="title">Recipes</T>
                {results.data.recipes.map((r) => (
                  <RecipeCardView key={r.id} recipe={r} />
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
