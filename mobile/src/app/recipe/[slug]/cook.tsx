import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { CaretLeft, CaretRight, ListBullets, Pause, Play, X } from "phosphor-react-native";
import { useEffect, useRef, useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { RecipeDetail } from "@/shared/types";
import { formatQuantity } from "@/shared/format";
import { Button, Loading, T } from "@/components/ui";
import { api } from "@/lib/api";
import { fonts, useTheme } from "@/lib/theme";

function StepTimer({ minutes }: { minutes: number }) {
  const c = useTheme();
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setRunning(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => {
      if (ref.current) clearInterval(ref.current);
    };
  }, [running]);

  const done = left === 0;
  return (
    <Pressable
      onPress={() => (done ? setLeft(minutes * 60) : setRunning((r) => !r))}
      accessibilityRole="button"
      accessibilityLabel={running ? "Pause timer" : done ? "Reset timer" : "Start timer"}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        alignSelf: "flex-start",
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 999,
        backgroundColor: done ? c.saffron : running ? c.basil : c.wash,
      }}
    >
      {running ? <Pause size={22} color={c.basilInk} weight="fill" /> : <Play size={22} color={done ? "#3a1d10" : c.ink} weight="fill" />}
      <T style={{ fontFamily: fonts.semibold, fontSize: 22, color: running ? c.basilInk : done ? "#3a1d10" : c.ink, fontVariant: ["tabular-nums"] }}>
        {done ? "Done" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
      </T>
    </Pressable>
  );
}

export default function CookScreen() {
  useKeepAwake();
  const c = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [index, setIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const { data: r } = useQuery({ queryKey: ["recipe", slug], queryFn: () => api<RecipeDetail>(`/recipes/by-slug/${slug}`) });

  if (!r) return <Loading />;
  const step = r.steps[index];
  const last = index === r.steps.length - 1;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 8 }}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close cooking mode" hitSlop={10}>
          <X size={26} color={c.ink} />
        </Pressable>
        <Pressable
          onPress={() => setShowIngredients(true)}
          style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: c.wash, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}
        >
          <ListBullets size={20} color={c.ink} />
          <T variant="label">Ingredients</T>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 16 }}>
        {r.steps.map((s, i) => (
          <View key={s.id} style={{ flex: 1, height: 5, borderRadius: 4, backgroundColor: i <= index ? c.basil : c.wash2 }} />
        ))}
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 20 }}>
        <T style={{ fontFamily: fonts.semibold, color: c.basil, fontSize: 17 }} accessibilityLiveRegion="polite">
          Step {index + 1} of {r.steps.length}
        </T>
        <T style={{ fontFamily: fonts.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.3 }}>{step.body}</T>
        {step.timerMinutes ? <StepTimer key={step.id} minutes={step.timerMinutes} /> : null}
      </ScrollView>

      <View style={{ flexDirection: "row", justifyContent: "space-between", padding: 16, borderTopWidth: 1, borderColor: c.line }}>
        <Button
          label="Back"
          variant="ghost"
          size="lg"
          disabled={index === 0}
          icon={<CaretLeft size={20} color={c.ink2} weight="bold" />}
          onPress={() => setIndex((i) => Math.max(0, i - 1))}
        />
        {last ? (
          <Button label="Done" size="lg" onPress={() => router.back()} />
        ) : (
          <Button
            label="Next step"
            size="lg"
            icon={<CaretRight size={20} color={c.basilInk} weight="bold" />}
            onPress={() => {
              Haptics.selectionAsync();
              setIndex((i) => Math.min(r.steps.length - 1, i + 1));
            }}
          />
        )}
      </View>

      <Modal visible={showIngredients} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowIngredients(false)}>
        <View style={{ flex: 1, backgroundColor: c.paper, padding: 20, gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <T variant="title">Ingredients</T>
            <Pressable onPress={() => setShowIngredients(false)} accessibilityLabel="Close" hitSlop={10}>
              <X size={24} color={c.ink} />
            </Pressable>
          </View>
          <T variant="muted">For {r.servings} servings</T>
          <ScrollView>
            {r.ingredients.map((i) => (
              <T key={i.id} style={{ fontSize: 18, lineHeight: 26, paddingVertical: 8, borderBottomWidth: 1, borderColor: c.line }}>
                <T style={{ fontFamily: fonts.semibold, fontSize: 18 }}>
                  {formatQuantity(i.quantity)}
                  {i.unit ? ` ${i.unit}` : ""}{" "}
                </T>
                {i.name}
                {i.note ? <T style={{ color: c.ink3, fontSize: 18 }}>, {i.note}</T> : null}
              </T>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
