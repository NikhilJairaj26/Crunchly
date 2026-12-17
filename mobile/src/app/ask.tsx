import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { ForkKnife, X } from "phosphor-react-native";
import { useState } from "react";
import { View } from "react-native";

import { PhotoField } from "@/components/photo";
import { Button, Field, FormScreen, IconButton, Input, T } from "@/components/ui";
import { api, errorText, RequestError } from "@/lib/api";
import { useAppInfo } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

const EXAMPLES = ["What can I use instead of oregano?", "Why does my dal turn out watery?", "How do I stop rice sticking to the pot?", "Can I make this without a pressure cooker?"];

export default function Ask() {
  const c = useTheme();
  const qc = useQueryClient();
  const photosOn = useAppInfo()?.photosOn;
  const params = useLocalSearchParams<{ recipeId?: string; recipeTitle?: string }>();
  const [linked, setLinked] = useState(Boolean(params.recipeId));
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [example] = useState(() => EXAMPLES[new Date().getHours() % EXAMPLES.length]);

  async function ask() {
    setPending(true);
    setErrors({});
    try {
      const clean = tags.split(",").map((t) => t.trim().toLowerCase().replace(/[^a-z0-9 -]/g, "")).filter((t) => t.length >= 2).slice(0, 4);
      const { id } = await api<{ id: string }>("/help", { method: "POST", json: { title, body, photoUrl, recipeId: linked ? params.recipeId : null, tags: clean } });
      qc.invalidateQueries({ queryKey: ["help"] });
      qc.invalidateQueries({ queryKey: ["around"] });
      toast("It's up. We'll ring the bell when someone answers.");
      router.replace(`/question/${id}`);
    } catch (e) {
      if (e instanceof RequestError) setErrors(e.fields ?? {});
      toast.error(errorText(e, "Couldn't post that. Try again."));
      setPending(false);
    }
  }

  return (
    <FormScreen footer={<Button size="lg" label="Ask the kitchen" onPress={ask} pending={pending} disabled={title.trim().length < 8} />}>
      {linked ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: c.wash, borderRadius: 12, paddingLeft: 13 }}>
          <ForkKnife size={18} color={c.ink} />
          <T style={{ flex: 1 }}>
            About <T variant="bold">{params.recipeTitle}</T>
          </T>
          <IconButton label="Not about this recipe" onPress={() => setLinked(false)}>
            <X size={18} color={c.ink2} />
          </IconButton>
        </View>
      ) : null}
      <Field label="What are you stuck on?" error={errors.title}>
        <Input value={title} onChangeText={setTitle} autoFocus multiline submitBehavior="blurAndSubmit" maxLength={140} placeholder={example} accessibilityLabel="Your question" invalid={Boolean(errors.title)} />
      </Field>
      <Field label="More detail" hint="Only if it helps." error={errors.body}>
        <Input value={body} onChangeText={setBody} multiline maxLength={2000} placeholder="What you tried, what you have, what went wrong…" accessibilityLabel="More detail" style={{ minHeight: 120 }} />
      </Field>
      <Field label="Topics" hint="Up to 4, with commas between." error={errors.tags}>
        <Input value={tags} onChangeText={setTags} autoCapitalize="none" maxLength={100} placeholder="substitutes, rice, baking" accessibilityLabel="Topics" />
      </Field>
      {photosOn ? <PhotoField value={photoUrl} onChange={setPhotoUrl} kind="step" label="Add a photo" style={{ height: 140 }} /> : null}
    </FormScreen>
  );
}
