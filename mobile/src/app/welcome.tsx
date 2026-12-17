import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { UserSummary } from "@/shared/types";
import { DietPicker, GearPicker } from "@/components/kitchen-pickers";
import { Logo } from "@/components/logo";
import { Button, RowsSkeleton, T } from "@/components/ui";
import { UserRow } from "@/components/user-row";
import { api, errorText } from "@/lib/api";
import { useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

const STEPS = [
  ["What do you cook with?", "Tick what you've got. We'll hide recipes that need an oven if you don't have one."],
  ["What do you eat?", "Your feed, fridge and tonight's picks will stick to it. Change it any time in Settings."],
  ["Follow a few cooks", "What they cook turns up in your Following tab."],
] as const;

/** Three short steps after signing up: what you cook with, what you eat, who to follow. */
export default function Welcome() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const { viewer } = useViewer();
  const [step, setStep] = useState(0);
  const [gear, setGear] = useState<string[]>([]);
  const [diet, setDiet] = useState("any");
  const [pending, setPending] = useState(false);
  const home = useQuery({ queryKey: ["home", viewer?.id ?? null], queryFn: () => api<{ cooks: UserSummary[] }>("/home") });

  async function finish(skip: boolean) {
    setPending(true);
    try {
      await api("/me/kitchen", { method: "PUT", json: { gear: skip ? [] : gear, diet: skip ? "any" : diet, onboarded: true } });
      await qc.invalidateQueries({ queryKey: ["kitchen"] });
      router.replace(skip ? "/" : "/fridge");
    } catch (e) {
      toast.error(errorText(e, "Couldn't save that. Check your connection and try again."));
      setPending(false);
    }
  }

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: GUTTER }}>
        <Logo />
        <Button size="sm" variant="ghost" label="Skip for now" disabled={pending} onPress={() => finish(true)} />
      </View>
      <View style={{ flexDirection: "row", gap: 5, padding: GUTTER }} accessibilityLabel={`Step ${step + 1} of 3`}>
        {STEPS.map(([t], i) => (
          <View key={t} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= step ? c.haldi : c.wash2 }} />
        ))}
      </View>
      <ScrollView key={step} contentContainerStyle={{ padding: GUTTER, gap: 10, paddingBottom: 30 }}>
        {step === 0 && viewer ? (
          <T variant="bold" size={19}>
            Hi {viewer.name.split(" ")[0]}.
          </T>
        ) : null}
        <T variant="display" size={38}>
          {STEPS[step][0]}
        </T>
        <T color={c.ink2} style={{ marginBottom: 10 }}>
          {STEPS[step][1]}
        </T>
        {step === 0 ? (
          <GearPicker value={gear} onChange={setGear} />
        ) : step === 1 ? (
          <DietPicker value={diet} onChange={setDiet} />
        ) : home.isPending ? (
          <RowsSkeleton n={4} />
        ) : home.data?.cooks.length ? (
          home.data.cooks.map((u) => <UserRow key={u.id} user={u} follow />)
        ) : (
          <T>You&apos;re early. The first cooks will show up here.</T>
        )}
      </ScrollView>
      <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 12), borderTopWidth: 1, borderColor: c.line }}>
        {step ? <Button size="lg" variant="wash" label="Back" disabled={pending} onPress={() => setStep(step - 1)} /> : null}
        <Button size="lg" style={{ flex: 1 }} label={step < 2 ? "Next" : "Open my fridge"} pending={pending} onPress={() => (step < 2 ? setStep(step + 1) : finish(false))} />
      </View>
    </View>
  );
}
