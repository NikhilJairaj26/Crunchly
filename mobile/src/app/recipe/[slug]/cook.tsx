import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { CaretLeft, CaretRight, ListBullets, Pause, Play, Question, X } from "phosphor-react-native";
import { useEffect, useRef, useState } from "react";
import { AppState, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { formatQuantity } from "@/shared/format";
import type { RecipeDetail } from "@/shared/types";
import { Sheet } from "@/components/sheet";
import { Button, Failed, IconButton, Skeleton, T } from "@/components/ui";
import { api } from "@/lib/api";
import { useSignedIn, useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";

type Running = { endsAt: number } | { left: number };

/** Counts to a moment rather than tick by tick, so it's still right after the phone has been asleep. */
function StepTimer({ minutes, timer, onChange }: { minutes: number; timer?: Running; onChange: (t: Running) => void }) {
  const c = useTheme();
  const [now, setNow] = useState(() => Date.now());
  const state = timer ?? { left: minutes * 60_000 };
  const running = "endsAt" in state;
  const left = Math.max(0, running ? state.endsAt - now : state.left);
  const done = left === 0;
  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    const sub = AppState.addEventListener("change", () => setNow(Date.now()));
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [running, done]);
  const press = () => {
    const t = Date.now();
    setNow(t);
    Haptics.selectionAsync();
    onChange(done ? { left: minutes * 60_000 } : running ? { left } : { endsAt: t + left });
  };
  const s = Math.ceil(left / 1000);
  const fg = done ? c.haldiInk : running ? c.accentInk : c.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={done ? "Time's up. Reset timer" : running ? "Pause timer" : `Start a ${minutes} minute timer`} onPress={press} style={{ flexDirection: "row", alignItems: "center", gap: 12, alignSelf: "flex-start", minHeight: 62, borderRadius: 16, paddingHorizontal: 22, backgroundColor: done ? c.haldi : running ? c.accent : c.wash }}>
      {running && !done ? <Pause size={25} color={fg} weight="fill" /> : <Play size={25} color={fg} weight="fill" />}
      <T variant="display" size={30} color={fg} style={{ fontVariant: ["tabular-nums"], letterSpacing: -0.5, lineHeight: 36 }}>
        {done ? "Time's up" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}
      </T>
    </Pressable>
  );
}

export default function CookScreen() {
  useKeepAwake();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { viewer } = useViewer();
  const q = useQuery({ queryKey: ["recipe", slug, viewer?.id ?? null], queryFn: () => api<RecipeDetail>(`/recipes/by-slug/${slug}`) });
  const insets = useSafeAreaInsets();
  if (q.data?.steps.length) return <Cook r={q.data} />;
  return (
    <View style={{ padding: GUTTER, paddingTop: insets.top + 20, gap: 16 }}>
      {q.isPending ? <Skeleton style={{ height: 300 }} /> : <Failed error={q.error} onRetry={() => q.refetch()} />}
      <Button variant="ghost" label="Close" onPress={() => router.back()} />
    </View>
  );
}

function Cook({ r }: { r: RecipeDetail }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const signedIn = useSignedIn();
  const [index, setIndex] = useState(0);
  const [list, setList] = useState(false);
  const [timers, setTimers] = useState<Record<string, Running>>({});
  const step = r.steps[index];
  const last = index === r.steps.length - 1;
  const go = (by: number) => {
    Haptics.selectionAsync();
    setIndex((i) => Math.min(r.steps.length - 1, Math.max(0, i + by)));
  };

  // A timer buzzes when it ends, whichever step you've moved on to.
  const buzzed = useRef(new Set<number>());
  useEffect(() => {
    const ids = Object.values(timers).flatMap((t) => {
      if (!("endsAt" in t) || buzzed.current.has(t.endsAt)) return [];
      return setTimeout(
        () => {
          buzzed.current.add(t.endsAt);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning), 600);
        },
        Math.max(0, t.endsAt - Date.now()),
      );
    });
    return () => ids.forEach(clearTimeout);
  }, [timers]);

  const swipe = useRef(0);
  return (
    <View style={{ flex: 1, backgroundColor: c.counter, paddingTop: insets.top + 4 }}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 8, gap: 2 }}>
        <IconButton label="Stop cooking" onPress={() => router.back()}>
          <X size={25} color={c.ink} />
        </IconButton>
        <T variant="bold" numberOfLines={1} style={{ flex: 1 }}>
          {r.title}
        </T>
        <Button size="sm" variant="ghost" label="Stuck?" icon={(f) => <Question size={20} color={f} />} onPress={() => signedIn(() => router.push({ pathname: "/ask", params: { recipeId: r.id, recipeTitle: r.title } }))} />
        <IconButton label="Ingredients" onPress={() => setList(true)} style={{ backgroundColor: c.wash }}>
          <ListBullets size={23} color={c.ink} />
        </IconButton>
      </View>
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: GUTTER, paddingTop: 10 }} importantForAccessibility="no-hide-descendants">
        {r.steps.map((s, i) => (
          <View key={s.id} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= index ? c.accent : c.wash2 }} />
        ))}
      </View>
      <ScrollView
        key={step.id}
        onTouchStart={(e) => (swipe.current = e.nativeEvent.pageX)}
        onTouchEnd={(e) => {
          const by = e.nativeEvent.pageX - swipe.current;
          if (Math.abs(by) > 80) go(by < 0 ? 1 : -1);
        }}
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 22 }}
      >
        <T variant="bold" size={18} color={c.accentText} accessibilityLiveRegion="polite">
          Step {index + 1} of {r.steps.length}
        </T>
        <T variant="title" size={29} style={{ lineHeight: 37, letterSpacing: -0.5 }}>
          {step.body}
        </T>
        {step.timerMinutes ? <StepTimer minutes={step.timerMinutes} timer={timers[step.id]} onChange={(t) => setTimers((x) => ({ ...x, [step.id]: t }))} /> : null}
      </ScrollView>
      <View style={{ flexDirection: "row", gap: 10, borderTopWidth: 1, borderColor: c.line, paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 12) }}>
        <Button size="lg" variant="wash" label="Back" disabled={index === 0} icon={(f) => <CaretLeft size={20} color={f} weight="bold" />} onPress={() => go(-1)} />
        {last ? (
          <Button size="lg" style={{ flex: 1 }} label="Done. Say how it went" onPress={() => signedIn(() => router.dismissTo({ pathname: "/recipe/[slug]", params: { slug: r.slug, note: "1" } }))} />
        ) : (
          <Button size="lg" style={{ flex: 1 }} label="Next step" icon={(f) => <CaretRight size={20} color={f} weight="bold" />} onPress={() => go(1)} />
        )}
      </View>
      {list ? (
        <Sheet title="Ingredients" onClose={() => setList(false)}>
          <T variant="small">For {r.servings} {r.servings === 1 ? "serving" : "servings"}</T>
          <ScrollView style={{ flexShrink: 1, marginTop: 8 }}>
            {r.ingredients.map((i) => (
              <T key={i.id} size={18} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: c.line }}>
                <T variant="bold" size={18}>
                  {[formatQuantity(i.quantity), i.unit].filter(Boolean).join(" ")}{" "}
                </T>
                {i.name}
                {i.note ? `, ${i.note}` : ""}
              </T>
            ))}
          </ScrollView>
        </Sheet>
      ) : null}
    </View>
  );
}

