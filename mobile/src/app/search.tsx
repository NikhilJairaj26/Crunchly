import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { QuestionSummary, RecipeCard, UserSummary } from "@/shared/types";
import { PacketLink } from "@/components/packet";
import { QuestionCard } from "@/components/question-card";
import { Empty, Failed, Input, RowsSkeleton, T } from "@/components/ui";
import { UserRow } from "@/components/user-row";
import { api } from "@/lib/api";
import { useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";

export default function Search() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { viewer } = useViewer();
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(id);
  }, [text]);
  const results = useQuery({
    queryKey: ["search", q, viewer?.id ?? null],
    queryFn: async () => {
      const term = encodeURIComponent(q);
      const [found, help] = await Promise.all([api<{ recipes: RecipeCard[]; users: UserSummary[] }>(`/search?q=${term}`), api<{ items: QuestionSummary[] }>(`/help?limit=5&q=${term}`)]);
      return { ...found, questions: help.items };
    },
    enabled: q.length >= 2,
    placeholderData: (d) => d,
  });
  const d = q.length >= 2 ? results.data : undefined;
  return (
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: GUTTER, paddingTop: 4, gap: 24, paddingBottom: insets.bottom + 32 }}>
      <Input value={text} onChangeText={setText} autoFocus autoCorrect={false} returnKeyType="search" maxLength={80} placeholder="Dal, paneer, a cook's name…" accessibilityLabel="Search recipes, cooks and questions" style={{ backgroundColor: c.wash, borderColor: c.wash }} />
      {q.length < 2 ? (
        <T color={c.ink2}>Recipes, cooks, or something you&apos;re stuck on.</T>
      ) : results.isError ? (
        <Failed error={results.error} onRetry={() => results.refetch()} />
      ) : !d ? (
        <RowsSkeleton n={4} />
      ) : !d.recipes.length && !d.users.length && !d.questions.length ? (
        <Empty title={`Nothing for “${q}”`}>Try one word, like “rice” or “egg”.</Empty>
      ) : (
        <>
          {d.users.length ? (
            <View>
              <T variant="title">Cooks</T>
              {d.users.map((u) => (
                <UserRow key={u.id} user={u} />
              ))}
            </View>
          ) : null}
          {d.recipes.length ? (
            <View style={{ gap: 11 }}>
              <T variant="title">Recipes</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 }}>
                {d.recipes.map((r) => (
                  <PacketLink key={r.id} dish={r} style={{ width: "48.3%" }} />
                ))}
              </View>
            </View>
          ) : null}
          {d.questions.length ? (
            <View>
              <T variant="title">Kitchen help</T>
              {d.questions.map((x) => (
                <QuestionCard key={x.id} q={x} />
              ))}
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
