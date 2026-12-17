import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { ArrowDown, ArrowUp, Plus, Timer, X } from "phosphor-react-native";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";

import type { AiDraft } from "@/shared/ai-draft";
import { formatQuantity } from "@/shared/format";
import { parseIngredient } from "@/shared/parse-ingredient";
import { fromDraft, fromRecipe, key, toDraft, toPayload, type RecipeForm } from "@/shared/recipe-form";
import type { RecipeDetail } from "@/shared/types";
import { api, errorText, RequestError } from "@/lib/api";
import { useAppInfo } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { AiHelper, AiStart } from "./ai";
import { GearPicker } from "./kitchen-pickers";
import { recipePath } from "./packet";
import { PhotoField } from "./photo";
import { Button, Chip, Field, FormScreen, IconButton, Input, T } from "./ui";

const digits = (v: string) => v.replace(/\D/g, "");
/** Swaps an item with its neighbour. */
function moved<X>(xs: X[], i: number, by: -1 | 1) {
  const out = [...xs];
  [out[i], out[i + by]] = [out[i + by], out[i]];
  return out;
}

/** Writing a new recipe or changing one. What you type is kept on the phone until you save it. */
export function RecipeEditor({ recipe, header }: { recipe?: RecipeDetail; header?: React.ReactNode }) {
  const c = useTheme();
  const qc = useQueryClient();
  const info = useAppInfo();
  const ai = info?.aiEnabled !== false;
  const draftKey = `crunchly.draft.${recipe?.id ?? "new"}`;
  const [s, setS] = useState<RecipeForm>(() => fromRecipe(recipe));
  const [aiDone, setAiDone] = useState(Boolean(recipe));
  const [saved, setSaved] = useState<RecipeForm | null>(null);
  const [tag, setTag] = useState("");
  const [quick, setQuick] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<"draft" | "published" | null>(null);
  const touched = useRef(false);

  useEffect(() => {
    void AsyncStorage.getItem(draftKey).then((raw) => {
      // Nothing to offer once they have started writing.
      if (!raw || touched.current) return;
      try {
        setSaved({ ...fromRecipe(), ...JSON.parse(raw) });
      } catch {
        /* a broken copy isn't worth offering */
      }
    });
  }, [draftKey]);

  useEffect(() => {
    if (!touched.current) return;
    const id = setTimeout(() => void AsyncStorage.setItem(draftKey, JSON.stringify(s)), 800);
    return () => clearTimeout(id);
  }, [s, draftKey]);

  function change(next: Partial<RecipeForm>) {
    touched.current = true;
    setS((x) => ({ ...x, ...next, unsure: x.unsure.filter((u) => !(u.split(".")[0] in next)) }));
  }
  const row = <K extends "ingredients" | "steps">(list: K, id: string, next: Partial<RecipeForm[K][number]>) => change({ [list]: (s[list] as { key: string }[]).map((x) => (x.key === id ? { ...x, ...next } : x)) } as Partial<RecipeForm>);
  const unsure = (k: string) => s.unsure.includes(k) || s.unsure.some((u) => u.startsWith(`${k}.`));

  function apply(d: AiDraft) {
    touched.current = true;
    setS((x) => fromDraft(d, x.coverUrl));
    setAiDone(true);
    setErrors({});
  }

  function addTag() {
    const t = tag.trim().toLowerCase().replace(/[^a-z0-9 -]/g, "");
    if (t.length >= 2 && !s.tags.includes(t) && s.tags.length < 8) change({ tags: [...s.tags, t] });
    setTag("");
  }

  function addIngredients() {
    const lines = quick.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    change({
      ingredients: [
        ...s.ingredients,
        ...lines.map((l) => {
          const p = parseIngredient(l);
          return { key: key(), quantity: p.quantity != null ? formatQuantity(p.quantity) : "", unit: p.unit ?? "", name: p.name, note: p.note ?? "" };
        }),
      ],
    });
    setQuick("");
  }

  async function submit(status: "draft" | "published") {
    setPending(status);
    setErrors({});
    try {
      const json = toPayload(s, status);
      const res = await api<{ slug: string }>(recipe ? `/recipes/${recipe.id}` : "/recipes", { method: recipe ? "PUT" : "POST", json });
      await AsyncStorage.removeItem(draftKey);
      touched.current = false;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      for (const k of ["feed", "recipe", "profile-recipes", "profile", "me"]) qc.invalidateQueries({ queryKey: [k] });
      toast(status === "draft" ? "Draft saved" : recipe?.status === "published" ? "Recipe updated" : "Recipe published");
      if (recipe) router.back();
      else {
        setS(fromRecipe());
        setSaved(null);
        setAiDone(false);
        router.push(recipePath(res.slug));
      }
    } catch (e) {
      if (e instanceof RequestError) setErrors(e.fields ?? {});
      toast.error(errorText(e, "Couldn't save. Check your connection."));
    } finally {
      setPending(null);
    }
  }

  if (saved)
    return (
      <FormScreen>
        {header}
        <View style={{ backgroundColor: c.haldi, borderRadius: 18, padding: 18, gap: 14 }}>
          <T variant="title" color={c.haldiInk}>
            You were in the middle of {saved.title ? `“${saved.title}”` : "a recipe"}
          </T>
          <Button
            label="Carry on"
            colors={{ bg: "#17130f", fg: "#ffffff" }}
            onPress={() => {
              touched.current = true;
              setS(saved);
              setAiDone(true);
              setSaved(null);
            }}
          />
          <Button
            label="Start fresh"
            colors={{ bg: "transparent", fg: c.haldiInk }}
            onPress={() => {
              void AsyncStorage.removeItem(draftKey);
              setSaved(null);
            }}
          />
        </View>
      </FormScreen>
    );

  if (ai && !aiDone)
    return (
      <FormScreen>
        {header}
        <AiStart onDraft={apply} onSkip={() => setAiDone(true)} />
      </FormScreen>
    );

  const number = (k: "prepMinutes" | "cookMinutes" | "servings" | "costPerServing", label: string, placeholder?: string) => (
    <View style={{ width: "47%", flexGrow: 1 }}>
      <Field label={label} error={errors[k]}>
        <Input value={s[k]} onChangeText={(v) => change({ [k]: digits(v) })} keyboardType="number-pad" placeholder={placeholder} accessibilityLabel={label} maxLength={5} unsure={unsure(k)} invalid={Boolean(errors[k])} />
      </Field>
    </View>
  );

  return (
    <FormScreen
      footer={
        <View style={{ flexDirection: "row", gap: 10 }}>
          {recipe?.status !== "published" ? <Button style={{ flex: 1 }} variant="outline" label="Save draft" pending={pending === "draft"} disabled={Boolean(pending)} onPress={() => submit("draft")} /> : null}
          <Button style={{ flex: 1.3 }} label={recipe?.status === "published" ? "Save changes" : "Publish recipe"} pending={pending === "published"} disabled={Boolean(pending)} onPress={() => submit("published")} />
        </View>
      }
    >
      {header}
      {s.unsure.length ? (
        <View style={{ backgroundColor: c.haldi, borderRadius: 14, padding: 14, gap: 8 }}>
          <T color={c.haldiInk}>The helper guessed {s.unsure.length === 1 ? "one thing" : `${s.unsure.length} things`}. They&apos;re outlined in yellow. Fix them or keep them.</T>
          <Button size="sm" label="They're all fine" colors={{ bg: "#17130f", fg: "#ffffff" }} onPress={() => setS({ ...s, unsure: [] })} style={{ alignSelf: "flex-start" }} />
        </View>
      ) : null}
      {ai ? <AiHelper getDraft={() => toDraft(s)} onApply={apply} /> : null}

      {info?.photosOn ? <PhotoField value={s.coverUrl} onChange={(coverUrl) => change({ coverUrl })} kind="cover" label="Add a photo of the dish" style={{ aspectRatio: 1 }} /> : null}

      <Field label="Title" error={errors.title}>
        <Input value={s.title} onChangeText={(title) => change({ title })} placeholder="Amma's tomato rasam" accessibilityLabel="Title" maxLength={90} unsure={unsure("title")} invalid={Boolean(errors.title)} />
      </Field>
      <Field label="What makes it good?" hint="A line or two. Where it's from, when you make it." error={errors.summary}>
        <Input value={s.summary} onChangeText={(summary) => change({ summary })} multiline accessibilityLabel="What makes it good?" maxLength={400} unsure={unsure("summary")} style={{ minHeight: 90 }} />
      </Field>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {number("prepMinutes", "Prep (min)")}
        {number("cookMinutes", "Cook (min)")}
        {number("servings", "Serves")}
        {number("costPerServing", "₹ a plate", "40")}
      </View>
      <Field label="Cuisine" error={errors.cuisine}>
        <Input value={s.cuisine} onChangeText={(cuisine) => change({ cuisine })} placeholder="Kerala" accessibilityLabel="Cuisine" maxLength={40} unsure={unsure("cuisine")} />
      </Field>
      <Field label="Effort">
        <View style={{ flexDirection: "row", gap: 8 }}>
          {(["easy", "medium", "hard"] as const).map((d) => (
            <Chip key={d} label={d[0].toUpperCase() + d.slice(1)} on={s.difficulty === d} onPress={() => change({ difficulty: d })} />
          ))}
        </View>
      </Field>

      <View style={{ gap: 10 }}>
        <T variant="title">Ingredients</T>
        {errors.ingredients ? <T color={c.beet}>{errors.ingredients}</T> : null}
        {s.ingredients.map((i, n) => (
          <View key={i.key} style={{ gap: 6, borderRadius: 14, padding: 10, backgroundColor: c.wash, borderWidth: 1.5, borderColor: unsure(`ingredients.${n}`) ? c.haldi : c.wash }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              <Input value={i.name} onChangeText={(name) => row("ingredients", i.key, { name })} placeholder="Ingredient" accessibilityLabel={`Ingredient ${n + 1}`} maxLength={120} invalid={Boolean(errors[`ingredients.${n}.name`])} style={{ flex: 1 }} />
              <IconButton label={`Remove ${i.name || "ingredient"}`} onPress={() => change({ ingredients: s.ingredients.filter((x) => x.key !== i.key) })}>
                <X size={20} color={c.ink2} />
              </IconButton>
            </View>
            <View style={{ flexDirection: "row", gap: 6 }}>
              <Input value={i.quantity} onChangeText={(quantity) => row("ingredients", i.key, { quantity })} placeholder="1½" accessibilityLabel={`Amount of ${i.name || "ingredient"}`} maxLength={12} style={{ width: 70 }} />
              <Input value={i.unit} onChangeText={(unit) => row("ingredients", i.key, { unit })} placeholder="cup" accessibilityLabel={`Unit for ${i.name || "ingredient"}`} autoCapitalize="none" maxLength={24} style={{ width: 84 }} />
              <Input value={i.note} onChangeText={(note) => row("ingredients", i.key, { note })} placeholder="Note" accessibilityLabel={`Note on ${i.name || "ingredient"}`} maxLength={120} style={{ flex: 1 }} />
            </View>
          </View>
        ))}
        <Field label="Add ingredients" hint={'One on each line. "1 1/2 cups flour, sifted" splits itself up.'}>
          <Input value={quick} onChangeText={setQuick} multiline placeholder="2 cloves garlic, crushed" accessibilityLabel="Add ingredients" style={{ minHeight: 74 }} />
        </Field>
        <Button variant="wash" label="Add" disabled={!quick.trim()} onPress={addIngredients} icon={(fg) => <Plus size={18} color={fg} weight="bold" />} style={{ alignSelf: "flex-start" }} />
      </View>

      <View style={{ gap: 14 }}>
        <T variant="title">Method</T>
        {errors.steps ? <T color={c.beet}>{errors.steps}</T> : null}
        {s.steps.map((st, n) => (
          <View key={st.key} style={{ gap: 7 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <T variant="display" size={30} style={{ flex: 1 }}>
                {n + 1}
              </T>
              <IconButton label={`Move step ${n + 1} up`} disabled={n === 0} onPress={() => change({ steps: moved(s.steps, n, -1) })}>
                <ArrowUp size={20} color={c.ink2} />
              </IconButton>
              <IconButton label={`Move step ${n + 1} down`} disabled={n === s.steps.length - 1} onPress={() => change({ steps: moved(s.steps, n, 1) })}>
                <ArrowDown size={20} color={c.ink2} />
              </IconButton>
              <IconButton label={`Remove step ${n + 1}`} disabled={s.steps.length === 1} onPress={() => change({ steps: s.steps.filter((x) => x.key !== st.key) })}>
                <X size={20} color={c.ink2} />
              </IconButton>
            </View>
            <Input value={st.body} onChangeText={(body) => row("steps", st.key, { body })} multiline placeholder={n === 0 ? "Heat the oil until it shimmers…" : "Then…"} accessibilityLabel={`Step ${n + 1}`} maxLength={1500} unsure={unsure(`steps.${n}`)} style={{ minHeight: 88 }} />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Timer size={20} color={c.ink2} />
              <Input value={st.timerMinutes} onChangeText={(v) => row("steps", st.key, { timerMinutes: digits(v) })} keyboardType="number-pad" placeholder="Timer" accessibilityLabel={`Timer minutes for step ${n + 1}`} maxLength={4} style={{ width: 88 }} />
              <T variant="small">minutes</T>
            </View>
            {info?.photosOn ? <PhotoField value={st.imageUrl} onChange={(imageUrl) => row("steps", st.key, { imageUrl })} kind="step" label="Step photo" style={st.imageUrl ? { aspectRatio: 3 / 2 } : { height: 84 }} /> : null}
          </View>
        ))}
        <Button variant="wash" label="Add step" onPress={() => change({ steps: [...s.steps, { key: key(), body: "", timerMinutes: "", imageUrl: null }] })} icon={(fg) => <Plus size={18} color={fg} weight="bold" />} style={{ alignSelf: "flex-start" }} />
      </View>

      <Field label="Tags" hint="Up to 8." error={errors.tags}>
        {s.tags.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {s.tags.map((t) => (
              <Chip key={t} label={t} icon={(fg) => <X size={14} color={fg} weight="bold" />} onPress={() => change({ tags: s.tags.filter((x) => x !== t) })} />
            ))}
          </View>
        ) : null}
        <Input value={tag} onChangeText={setTag} onSubmitEditing={addTag} onBlur={addTag} submitBehavior="submit" autoCapitalize="none" placeholder="vegetarian, then press enter" accessibilityLabel="Add a tag" maxLength={24} />
      </Field>

      <Field label="What do you need to cook it?" hint="People without these won't see it in their kitchen feed. Leave it empty if it needs nothing special.">
        <GearPicker value={s.gear} onChange={(gear) => change({ gear })} />
      </Field>
    </FormScreen>
  );
}
