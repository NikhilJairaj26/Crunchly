import { useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ArrowDown, ArrowUp, Camera, Trash } from "phosphor-react-native";
import { useState } from "react";
import { ActionSheetIOS, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { parseIngredient } from "@/shared/parse-ingredient";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button, Field, Input, Loading, T } from "@/components/ui";
import { api, RequestError, uploadImage } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { fonts, useTheme } from "@/lib/theme";

type Step = { key: string; body: string; timer: string };
const newKey = () => Math.random().toString(36).slice(2);
const toInt = (v: string) => (v.trim() ? Math.max(0, parseInt(v, 10) || 0) : null);

export default function NewRecipeScreen() {
  const c = useTheme();
  const qc = useQueryClient();
  const { data: session, isPending } = useSession();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [cover, setCover] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [prep, setPrep] = useState("");
  const [cook, setCook] = useState("");
  const [servings, setServings] = useState("2");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [cuisine, setCuisine] = useState("");
  const [tags, setTags] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [steps, setSteps] = useState<Step[]>([{ key: newKey(), body: "", timer: "" }]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<"draft" | "published" | null>(null);

  if (isPending) return <Loading />;
  if (!session?.user) return <SignInPrompt title="Share a recipe" body="Join to post the dishes you cook. No photo needed: the title becomes the cover." />;

  async function pick(source: "camera" | "library") {
    const perm = source === "camera" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert("Permission needed", "Allow access in Settings to add a photo.");
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 0.8, allowsEditing: true, aspect: [4, 5] };
    const res = source === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (res.canceled) return;
    const asset = res.assets[0];
    setUploading(true);
    try {
      setCover(await uploadImage(asset.uri, "cover", asset.mimeType ?? "image/jpeg"));
    } catch (e) {
      Alert.alert("Upload failed", e instanceof RequestError ? e.message : "Try another photo.");
    } finally {
      setUploading(false);
    }
  }

  function choosePhoto() {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions({ options: ["Take photo", "Choose from library", "Cancel"], cancelButtonIndex: 2 }, (i) => {
        if (i === 0) pick("camera");
        if (i === 1) pick("library");
      });
    } else {
      Alert.alert("Add a photo", undefined, [
        { text: "Take photo", onPress: () => pick("camera") },
        { text: "Choose from library", onPress: () => pick("library") },
        { text: "Cancel", style: "cancel" },
      ]);
    }
  }

  function move(i: number, d: -1 | 1) {
    setSteps((s) => {
      const n = [...s];
      const j = i + d;
      if (j < 0 || j >= n.length) return s;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }

  async function submit(status: "draft" | "published") {
    setSaving(status);
    setErrors({});
    try {
      const res = await api<{ slug: string }>("/recipes", {
        method: "POST",
        json: {
          title,
          summary,
          coverUrl: cover,
          prepMinutes: toInt(prep),
          cookMinutes: toInt(cook),
          servings: Math.max(1, toInt(servings) ?? 1),
          difficulty,
          cuisine,
          tags: tags.split(",").map((t) => t.trim().toLowerCase()).filter((t) => t.length >= 2),
          status,
          ingredients: ingredients
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean)
            .map((l) => parseIngredient(l)),
          steps: steps.filter((s) => s.body.trim()).map((s) => ({ body: s.body, timerMinutes: toInt(s.timer) || null })),
        },
      });
      qc.invalidateQueries();
      setTitle("");
      setSummary("");
      setCover(null);
      setIngredients("");
      setSteps([{ key: newKey(), body: "", timer: "" }]);
      router.push(`/recipe/${res.slug}`);
    } catch (e) {
      if (e instanceof RequestError) {
        setErrors(e.fields ?? {});
        Alert.alert("Not quite", e.message);
      }
    } finally {
      setSaving(null);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 64 }} keyboardShouldPersistTaps="handled">
          <T variant="display">New recipe</T>

          <Pressable
            onPress={choosePhoto}
            disabled={uploading}
            accessibilityRole="button"
            accessibilityLabel={cover ? "Change photo" : "Add a photo of the dish"}
            style={{ aspectRatio: 4 / 5, borderRadius: 22, borderWidth: 2, borderStyle: "dashed", borderColor: c.line, backgroundColor: c.wash, overflow: "hidden", alignItems: "center", justifyContent: "center" }}
          >
            {cover ? (
              <Image alt="Cover photo" source={cover} style={{ position: "absolute", inset: 0 }} contentFit="cover" />
            ) : (
              <View style={{ alignItems: "center", gap: 8 }}>
                <Camera size={30} color={c.ink2} />
                <T variant="label" style={{ color: c.ink2 }}>{uploading ? "Uploading…" : "Add a photo of the dish"}</T>
                <T variant="muted">No photo? The title becomes the cover.</T>
              </View>
            )}
          </Pressable>
          {cover ? <Button label="Remove photo" variant="ghost" icon={<Trash size={18} color={c.ink2} />} onPress={() => setCover(null)} style={{ alignSelf: "flex-start" }} /> : null}

          <Field label="Title" error={errors.title}>
            <Input value={title} onChangeText={setTitle} placeholder="Amma's tomato rasam" maxLength={90} style={{ fontFamily: fonts.display, fontSize: 22 }} />
          </Field>
          <Field label="What makes it good?" error={errors.summary}>
            <Input value={summary} onChangeText={setSummary} multiline maxLength={400} style={{ minHeight: 80, textAlignVertical: "top" }} />
          </Field>

          <View style={{ flexDirection: "row", gap: 10 }}>
            {[
              ["Prep min", prep, setPrep],
              ["Cook min", cook, setCook],
              ["Serves", servings, setServings],
            ].map(([label, value, set]) => (
              <View key={label as string} style={{ flex: 1 }}>
                <Field label={label as string}>
                  <Input value={value as string} onChangeText={(v) => (set as (s: string) => void)(v.replace(/\D/g, ""))} keyboardType="number-pad" />
                </Field>
              </View>
            ))}
          </View>

          <Field label="Effort">
            <View style={{ flexDirection: "row", backgroundColor: c.wash, borderRadius: 999, padding: 4, alignSelf: "flex-start" }}>
              {(["easy", "medium", "hard"] as const).map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDifficulty(d)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: difficulty === d }}
                  style={{ paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, backgroundColor: difficulty === d ? c.paper : "transparent" }}
                >
                  <T style={{ fontFamily: fonts.semibold, textTransform: "capitalize", color: difficulty === d ? c.ink : c.ink2 }}>{d}</T>
                </Pressable>
              ))}
            </View>
          </Field>

          <Field label="Cuisine">
            <Input value={cuisine} onChangeText={setCuisine} placeholder="Kerala" maxLength={40} />
          </Field>
          <Field label="Tags" hint="Separate with commas.">
            <Input value={tags} onChangeText={setTags} placeholder="vegetarian, weeknight" autoCapitalize="none" />
          </Field>

          <Field label="Ingredients" hint={'One per line. "1 1/2 cups flour, sifted" is split into amount, unit and name.'} error={errors.ingredients}>
            <Input value={ingredients} onChangeText={setIngredients} multiline placeholder={"2 cloves garlic, crushed\n1 tbsp ghee"} style={{ minHeight: 140, textAlignVertical: "top" }} />
          </Field>

          <View style={{ gap: 12 }}>
            <T variant="label">Method</T>
            {errors.steps ? <T style={{ color: c.beet }}>{errors.steps}</T> : null}
            {steps.map((s, i) => (
              <View key={s.key} style={{ flexDirection: "row", gap: 10 }}>
                <T style={{ fontFamily: fonts.display, fontSize: 24, color: c.basil, width: 26, marginTop: 8 }}>{i + 1}</T>
                <View style={{ flex: 1, gap: 6 }}>
                  <Input
                    value={s.body}
                    onChangeText={(v) => setSteps((all) => all.map((x) => (x.key === s.key ? { ...x, body: v } : x)))}
                    multiline
                    placeholder={i === 0 ? "Heat the oil until it shimmers…" : "Then…"}
                    style={{ minHeight: 72, textAlignVertical: "top" }}
                    accessibilityLabel={`Step ${i + 1}`}
                  />
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Input
                      value={s.timer}
                      onChangeText={(v) => setSteps((all) => all.map((x) => (x.key === s.key ? { ...x, timer: v.replace(/\D/g, "") } : x)))}
                      keyboardType="number-pad"
                      placeholder="Timer (min)"
                      style={{ minHeight: 40, width: 120, paddingVertical: 8 }}
                    />
                    <Pressable onPress={() => move(i, -1)} accessibilityLabel={`Move step ${i + 1} up`} hitSlop={6} style={{ padding: 6 }}>
                      <ArrowUp size={18} color={c.ink2} />
                    </Pressable>
                    <Pressable onPress={() => move(i, 1)} accessibilityLabel={`Move step ${i + 1} down`} hitSlop={6} style={{ padding: 6 }}>
                      <ArrowDown size={18} color={c.ink2} />
                    </Pressable>
                    {steps.length > 1 ? (
                      <Pressable onPress={() => setSteps((all) => all.filter((x) => x.key !== s.key))} accessibilityLabel={`Remove step ${i + 1}`} hitSlop={6} style={{ padding: 6 }}>
                        <Trash size={18} color={c.ink2} />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            ))}
            <Button label="Add step" variant="secondary" onPress={() => setSteps((s) => [...s, { key: newKey(), body: "", timer: "" }])} style={{ alignSelf: "flex-start" }} />
          </View>

          <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
            <Button label="Save draft" variant="outline" size="lg" pending={saving === "draft"} disabled={!!saving} onPress={() => submit("draft")} style={{ flex: 1 }} />
            <Button label="Publish" size="lg" pending={saving === "published"} disabled={!!saving || uploading} onPress={() => submit("published")} style={{ flex: 1 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
