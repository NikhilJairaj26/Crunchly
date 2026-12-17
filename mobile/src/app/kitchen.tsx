import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import type { Kitchen } from "@/shared/types";
import { DietPicker, GearPicker } from "@/components/kitchen-pickers";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button, Failed, FormScreen, Skeleton, T } from "@/components/ui";
import { api, errorText } from "@/lib/api";
import { useKitchen, useViewer } from "@/lib/hooks";
import { GUTTER, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

export default function KitchenScreen() {
  const { viewer } = useViewer();
  const q = useKitchen();
  if (!viewer) return <SignInPrompt title="Your kitchen" body="Log in to say what you cook with and what you eat." />;
  if (q.data) return <Form kitchen={q.data} />;
  return <View style={{ padding: GUTTER }}>{q.isError ? <Failed error={q.error} onRetry={() => q.refetch()} /> : <Skeleton style={{ height: 400 }} />}</View>;
}

function Form({ kitchen }: { kitchen: Kitchen }) {
  const c = useTheme();
  const qc = useQueryClient();
  const [gear, setGear] = useState(kitchen.gear);
  const [diet, setDiet] = useState(kitchen.diet);
  const [pending, setPending] = useState(false);
  async function save() {
    setPending(true);
    try {
      await api("/me/kitchen", { method: "PUT", json: { gear, diet, onboarded: true } });
      for (const k of ["kitchen", "feed", "matches", "tonight", "profile"]) qc.invalidateQueries({ queryKey: [k] });
      toast("Kitchen saved. Your feed and fridge now match it.");
      router.back();
    } catch (e) {
      toast.error(errorText(e, "Couldn't save your kitchen."));
      setPending(false);
    }
  }
  return (
    <FormScreen footer={<Button size="lg" label="Save kitchen" onPress={save} pending={pending} />}>
      <View>
        <T variant="title">What do you cook with?</T>
        <T color={c.ink2}>We&apos;ll hide recipes that need an oven if you don&apos;t have one.</T>
      </View>
      <GearPicker value={gear} onChange={setGear} />
      <T variant="title">What do you eat?</T>
      <DietPicker value={diet} onChange={setDiet} />
    </FormScreen>
  );
}
