import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import type { Profile } from "@/shared/types";
import { Avatar } from "@/components/avatar";
import { PhotoField } from "@/components/photo";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button, Failed, Field, FormScreen, Input, Skeleton } from "@/components/ui";
import { api, errorText, RequestError } from "@/lib/api";
import { authClient } from "@/lib/auth";
import { useAppInfo, useMe, useViewer } from "@/lib/hooks";
import { GUTTER } from "@/lib/theme";
import { toast } from "@/lib/toast";

export default function EditProfile() {
  const { viewer } = useViewer();
  const q = useMe();
  if (!viewer) return <SignInPrompt title="Edit profile" body="Log in to change your profile." />;
  if (q.data) return <Form p={q.data.profile} />;
  return <View style={{ padding: GUTTER }}>{q.isError ? <Failed error={q.error} onRetry={() => q.refetch()} /> : <Skeleton style={{ height: 320 }} />}</View>;
}

function Form({ p }: { p: Profile }) {
  const qc = useQueryClient();
  const photosOn = useAppInfo()?.photosOn;
  const [f, setF] = useState({ name: p.name, bio: p.bio ?? "", location: p.location ?? "", website: p.website ?? "", image: p.image });
  const [username, setUsername] = useState(p.username);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  async function save() {
    const next = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(next)) return setErrors({ username: "3–24 letters, numbers or underscores." });
    setPending(true);
    setErrors({});
    try {
      const website = f.website.trim();
      await api("/me", { method: "PATCH", json: { ...f, website: website && !/^https?:\/\//i.test(website) ? `https://${website}` : website } });
      if (next !== p.username) {
        const { error } = await authClient.updateUser({ username: next });
        if (error) {
          setErrors({ username: error.message ?? "That username isn't available." });
          setPending(false);
          return;
        }
      }
      await authClient.getSession({ query: { disableCookieCache: true } });
      qc.invalidateQueries();
      toast("Profile saved");
      router.back();
    } catch (e) {
      if (e instanceof RequestError) setErrors(e.fields ?? {});
      toast.error(errorText(e, "Couldn't save your profile."));
      setPending(false);
    }
  }

  return (
    <FormScreen footer={<Button size="lg" label="Save profile" onPress={save} pending={pending} />}>
      {photosOn ? <PhotoField value={f.image} onChange={(image) => setF({ ...f, image })} kind="avatar" label="Add your photo" style={{ width: 120, height: 120, borderRadius: 60 }} /> : <Avatar name={f.name || p.name} username={username} image={f.image} size={92} />}
      <Field label="Name" error={errors.name}>
        <Input value={f.name} onChangeText={set("name")} maxLength={50} autoComplete="name" accessibilityLabel="Name" invalid={Boolean(errors.name)} />
      </Field>
      <Field label="Username" hint="Your profile link. Old links stop working if you change it." error={errors.username}>
        <Input value={username} onChangeText={setUsername} maxLength={24} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Username" invalid={Boolean(errors.username)} />
      </Field>
      <Field label="Bio" hint="What do you cook most? Where?" error={errors.bio}>
        <Input value={f.bio} onChangeText={set("bio")} multiline maxLength={300} accessibilityLabel="Bio" style={{ minHeight: 96 }} />
      </Field>
      <Field label="Location" error={errors.location}>
        <Input value={f.location} onChangeText={set("location")} maxLength={60} accessibilityLabel="Location" />
      </Field>
      <Field label="Website" error={errors.website}>
        <Input value={f.website} onChangeText={set("website")} maxLength={200} autoCapitalize="none" autoCorrect={false} keyboardType="url" accessibilityLabel="Website" invalid={Boolean(errors.website)} />
      </Field>
    </FormScreen>
  );
}
