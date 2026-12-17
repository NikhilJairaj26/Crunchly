import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { CheckCircle, CookingPot, DotsThree, Minus, Plus, Timer, WarningCircle } from "phosphor-react-native";
import { useRef, useState } from "react";
import { Alert, Pressable, RefreshControl, ScrollView, Share, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { dishColour } from "@/shared/covers";
import { formatMinutes, formatQuantity } from "@/shared/format";
import { gearLabel, rupees } from "@/shared/kitchen";
import type { LeftoverGroup, QuestionSummary, RecipeDetail, UserSummary } from "@/shared/types";
import { Avatar } from "@/components/avatar";
import { Notes, type Writing } from "@/components/notes";
import { BigMinutes, PacketLink } from "@/components/packet";
import { Reactions, recipeLink } from "@/components/post";
import { QuestionCard } from "@/components/question-card";
import { Button, Empty, Failed, IconButton, Skeleton, Strip, T } from "@/components/ui";
import { api, errorText } from "@/lib/api";
import { useKitchen, usePull, useSignedIn, useViewer } from "@/lib/hooks";
import { openSheet } from "@/lib/sheets";
import { GUTTER, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

type Around = { madeBy: { cooks: UserSummary[]; total: number }; questions: QuestionSummary[]; leftovers: LeftoverGroup[] };

export default function RecipeScreen() {
  const { slug, note } = useLocalSearchParams<{ slug: string; note?: string }>();
  const { viewer } = useViewer();
  const q = useQuery({ queryKey: ["recipe", slug, viewer?.id ?? null], queryFn: () => api<RecipeDetail>(`/recipes/by-slug/${slug}`) });
  if (q.data) return <Recipe key={note ?? "read"} r={q.data} startNote={note === "1"} />;
  if (q.isPending)
    return (
      <View style={{ gap: 14, padding: GUTTER }}>
        <Skeleton style={{ aspectRatio: 1 }} />
        <Skeleton style={{ height: 44, width: "75%" }} />
        <Skeleton style={{ height: 180 }} />
      </View>
    );
  return <View style={{ padding: GUTTER }}>{(q.error as { status?: number }).status === 404 ? <Empty title="That recipe's gone">The cook may have taken it down.</Empty> : <Failed error={q.error} onRetry={() => q.refetch()} />}</View>;
}

function Recipe({ r, startNote }: { r: RecipeDetail; startNote: boolean }) {
  const c = useTheme();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const signedIn = useSignedIn();
  const { viewer } = useViewer();
  const { bg, fg } = dishColour(r.title, r.slug);
  const kitchen = useKitchen().data;
  const published = r.status === "published";
  const around = useQuery({ queryKey: ["around", r.id, viewer?.id ?? null], queryFn: () => api<Around>(`/recipes/${r.id}/around`), enabled: published }).data;
  const [servings, setServings] = useState(r.servings);
  const [ticked, setTicked] = useState<string[]>([]);
  const [writing, setWriting] = useState<Writing>(startNote ? { made: true } : null);
  const scroll = useRef<ScrollViewInstance>(null);
  // The notes sit inside a padded block under the packet, so both offsets count.
  const headerHeight = useRef(0);
  const notesAt = useRef(0);
  const pull = usePull("recipe", "around", "notes");
  const factor = servings / r.servings;
  const lacking = kitchen?.gear.length ? r.gear.filter((g) => !kitchen.gear.includes(g)) : [];
  const prep = formatMinutes(r.prepMinutes);
  const cook = formatMinutes(r.cookMinutes);
  const facts = [
    `Serves ${r.servings}`,
    r.costPerServing ? `${rupees(r.costPerServing)} a plate` : null,
    prep && cook ? `${prep} prep, ${cook} cooking` : null,
    { easy: "Easy", medium: "Takes some care", hard: "A project" }[r.difficulty],
    r.cuisine,
  ].filter(Boolean);

  const remove = () =>
    Alert.alert("Delete this recipe?", "Its notes go too. This can't be undone.", [
      { text: "Keep it", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api(`/recipes/${r.id}`, { method: "DELETE" });
            router.back();
            qc.removeQueries({ queryKey: ["recipe", r.slug] });
            for (const k of ["feed", "home", "profile", "profile-recipes", "box", "shelf"]) qc.invalidateQueries({ queryKey: [k] });
            toast("Recipe deleted");
          } catch (e) {
            toast.error(errorText(e));
          }
        },
      },
    ]);
  const menu = () =>
    openSheet({
      kind: "menu",
      title: r.title,
      items: [
        { label: "Share the link", onPress: () => void Share.share({ message: recipeLink(r) }) },
        ...(r.isOwner
          ? [
              { label: "Edit", onPress: () => router.push({ pathname: "/recipe/[slug]/edit", params: { slug: r.slug } }) },
              { label: "Delete", danger: true, onPress: remove },
            ]
          : [{ label: "Report", danger: true, onPress: () => signedIn(() => openSheet({ kind: "report" as const, targetType: "recipe" as const, targetId: r.id })) }]),
      ],
    });
  const toNotes = () => scroll.current?.scrollTo({ y: headerHeight.current + notesAt.current, animated: true });

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: bg },
          headerTintColor: fg,
          headerRight: () => (
            <IconButton label="More options" onPress={menu}>
              <DotsThree size={28} color={fg} weight="bold" />
            </IconButton>
          ),
        }}
      />
      <StatusBar style={fg === "#ffffff" ? "light" : "dark"} />
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={fg} />}>
        {r.status !== "published" ? (
          <View style={{ backgroundColor: r.status === "hidden" ? c.beet : c.haldi, paddingHorizontal: GUTTER, paddingVertical: 10 }}>
            <T variant="label" color={r.status === "hidden" ? c.counter : c.haldiInk}>
              {r.status === "hidden" ? "We've hidden this recipe after a report. Only you can see it." : "This is a draft. Only you can see it until you publish."}
            </T>
          </View>
        ) : null}
        {/* The packet, opened out: the dish, its name, and how long it takes. */}
        <View style={{ backgroundColor: bg }}>
          {r.coverUrl ? <Image alt="" source={r.coverUrl} cachePolicy="memory-disk" contentFit="cover" style={{ aspectRatio: 1, backgroundColor: c.wash }} /> : null}
          <View style={{ padding: 18, gap: 24 }}>
            <View style={{ gap: 14 }}>
              <T variant="display" color={fg} size={r.title.length > 22 ? 42 : 56} accessibilityRole="header">
                {r.title}
              </T>
              <Pressable accessibilityRole="link" onPress={() => router.push(`/user/${r.author.username}`)} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 }}>
                <Avatar name={r.author.name} username={r.author.username} image={r.author.image} size={40} ring={fg} />
                <T variant="bold" color={fg}>
                  {r.author.name}
                </T>
              </Pressable>
            </View>
            <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 14 }}>
              <View style={{ flex: 1 }}>
                {facts.map((f) => (
                  <T key={f} variant="label" color={fg}>
                    {f}
                  </T>
                ))}
              </View>
              {r.totalMinutes ? <BigMinutes minutes={r.totalMinutes} color={fg} size={76} right /> : null}
            </View>
          </View>
        </View>

        <View onLayout={(e) => (headerHeight.current = e.nativeEvent.layout.y)} style={{ padding: GUTTER, paddingTop: 6, gap: 30 }}>
          <View style={{ gap: 10 }}>
            {published ? <Reactions recipe={r} onNotes={toNotes} onMade={toNotes} /> : <View style={{ height: 8 }} />}
            {r.steps.length ? <Button size="lg" label="Start cooking" icon={(f) => <CookingPot size={22} color={f} weight="fill" />} onPress={() => router.push({ pathname: "/recipe/[slug]/cook", params: { slug: r.slug } })} /> : null}
            {!published && r.isOwner ? <Button variant="outline" label="Keep writing" onPress={() => router.push({ pathname: "/recipe/[slug]/edit", params: { slug: r.slug } })} /> : null}
          </View>
          {r.summary ? (
            <T variant="label" size={20.5}>
              {r.summary}
            </T>
          ) : null}

          <View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
              <T variant="title">Ingredients</T>
              <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: c.wash, borderRadius: 12 }}>
                <IconButton label="Fewer servings" disabled={servings <= 1} onPress={() => setServings(servings - 1)}>
                  <Minus size={17} color={c.ink} weight="bold" />
                </IconButton>
                <T variant="label" size={15} accessibilityLiveRegion="polite" style={{ minWidth: 84, textAlign: "center" }}>
                  {servings} {servings === 1 ? "serving" : "servings"}
                </T>
                <IconButton label="More servings" disabled={servings >= 99} onPress={() => setServings(servings + 1)}>
                  <Plus size={17} color={c.ink} weight="bold" />
                </IconButton>
              </View>
            </View>
            {r.ingredients.map((i) => {
              const done = ticked.includes(i.id);
              const amount = [i.quantity != null ? formatQuantity(i.quantity * factor) : "", i.unit].filter(Boolean).join(" ");
              return (
                <Pressable key={i.id} accessibilityRole="checkbox" accessibilityState={{ checked: done }} onPress={() => setTicked(done ? ticked.filter((x) => x !== i.id) : [...ticked, i.id])} style={{ flexDirection: "row", gap: 12, minHeight: 46, paddingVertical: 10, borderTopWidth: 1, borderColor: c.line }}>
                  <View style={{ width: 21, height: 21, marginTop: 2, borderRadius: 6, borderWidth: done ? 0 : 2, borderColor: c.ink3, backgroundColor: done ? c.accent : "transparent" }} />
                  <T style={{ flex: 1, opacity: done ? 0.6 : 1, textDecorationLine: done ? "line-through" : "none" }}>
                    {amount ? <T variant="bold">{amount} </T> : null}
                    {i.name}
                    {i.note ? <T color={c.ink2}>, {i.note}</T> : null}
                  </T>
                </Pressable>
              );
            })}
            {ticked.length ? <Button size="sm" variant="ghost" label="Clear ticks" onPress={() => setTicked([])} style={{ alignSelf: "flex-start", marginLeft: -13 }} /> : null}
            <View style={{ marginTop: 14, gap: 5 }}>
              {r.gear.length ? (
                <>
                  <T color={c.ink2}>
                    <T variant="bold">You&apos;ll need</T> {r.gear.map(gearLabel).join(", ").toLowerCase()}
                  </T>
                  {kitchen?.gear.length ? (
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      {lacking.length ? <WarningCircle size={21} color={c.beet} weight="fill" /> : <CheckCircle size={21} color={c.basil} weight="fill" />}
                      <T variant="label" color={lacking.length ? c.beet : c.basil} style={{ flex: 1 }}>
                        {lacking.length ? `Your kitchen doesn't have: ${lacking.map(gearLabel).join(", ").toLowerCase()}` : "Fits your kitchen"}
                      </T>
                    </View>
                  ) : null}
                </>
              ) : (
                <T color={c.ink2}>
                  <T variant="bold">No special equipment.</T> A bowl and a spoon will do.
                </T>
              )}
              {r.tags.length ? (
                <T variant="small" style={{ marginTop: 5, textTransform: "capitalize" }}>
                  {r.tags.join("   ")}
                </T>
              ) : null}
            </View>
          </View>

          <View style={{ gap: 22 }}>
            <T variant="title">Method</T>
            {r.steps.map((s, i) => (
              <View key={s.id} style={{ flexDirection: "row", gap: 8 }}>
                <T variant="display" size={36} maxFontSizeMultiplier={1} style={{ width: 40, lineHeight: 34 }}>
                  {i + 1}
                </T>
                <View style={{ flex: 1, gap: 9 }}>
                  <T size={17.5}>{s.body}</T>
                  {s.timerMinutes ? (
                    <View style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, backgroundColor: c.wash, borderRadius: 9, paddingHorizontal: 11, paddingVertical: 5 }}>
                      <Timer size={17} color={c.ink} />
                      <T variant="label" size={15}>
                        {formatMinutes(s.timerMinutes)}
                      </T>
                    </View>
                  ) : null}
                  {s.imageUrl ? <Image alt={`Step ${i + 1}`} source={s.imageUrl} cachePolicy="memory-disk" contentFit="cover" style={{ aspectRatio: 3 / 2, borderRadius: 14, backgroundColor: c.wash }} /> : null}
                </View>
              </View>
            ))}
          </View>

          {published ? (
            <>
              <View onLayout={(e) => (notesAt.current = e.nativeEvent.layout.y)} style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 26 }}>
                <Notes recipe={r} madeBy={around?.madeBy} writing={writing} setWriting={setWriting} />
              </View>
              <View style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 26, gap: 10 }}>
                <T variant="title">Stuck on something?</T>
                <T color={c.ink2}>{around?.questions.length ? "Questions people asked about this recipe." : "Ask about a step, a swap or what went wrong. Someone who's made it will help."}</T>
                {around?.questions.map((x) => (
                  <QuestionCard key={x.id} q={x} />
                ))}
                <Button variant="outline" label="Ask about this recipe" style={{ alignSelf: "flex-start" }} onPress={() => signedIn(() => router.push({ pathname: "/ask", params: { recipeId: r.id, recipeTitle: r.title } }))} />
              </View>
            </>
          ) : null}

          {around?.leftovers.length ? (
            <View style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 26, gap: 16 }}>
              <View>
                <T variant="title">Use the rest</T>
                <T color={c.ink2}>There&apos;s always half a packet left. Here&apos;s where it can go.</T>
              </View>
              {around.leftovers.map((g) => (
                <View key={g.item} style={{ gap: 10 }}>
                  <T variant="bold" size={18}>
                    Leftover {g.label.toLowerCase()}?
                  </T>
                  <Strip gap={11}>
                    {g.recipes.map((x) => (
                      <PacketLink key={x.id} dish={x} style={{ width: 152 }} />
                    ))}
                  </Strip>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
