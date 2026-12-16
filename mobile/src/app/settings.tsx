import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Linking, ScrollView, View } from "react-native";

import type { Profile } from "@/shared/types";
import { Button, Field, Input, Loading, T } from "@/components/ui";
import { api, RequestError } from "@/lib/api";
import { authClient } from "@/lib/auth";
import { API_URL } from "@/lib/config";
import { useTheme } from "@/lib/theme";

export default function SettingsScreen() {
  const c = useTheme();
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: () => api<{ profile: Profile }>("/me") });
  const p = me.data?.profile;
  const [form, setForm] = useState<{ name: string; bio: string; location: string; website: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  if (!p) return <Loading />;
  const values = form ?? { name: p.name, bio: p.bio ?? "", location: p.location ?? "", website: p.website ?? "" };
  const set = (k: keyof typeof values) => (v: string) => setForm({ ...values, [k]: v });

  async function save() {
    setPending(true);
    setErrors({});
    try {
      await api("/me", { method: "PATCH", json: values });
      qc.invalidateQueries();
      Alert.alert("Profile saved");
    } catch (e) {
      if (e instanceof RequestError) setErrors(e.fields ?? {});
    } finally {
      setPending(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: c.paper }} contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 64 }}>
      <T variant="title">Profile</T>
      <Field label="Name" error={errors.name}>
        <Input value={values.name} onChangeText={set("name")} maxLength={50} />
      </Field>
      <Field label="Bio" error={errors.bio}>
        <Input value={values.bio} onChangeText={set("bio")} multiline maxLength={300} style={{ minHeight: 80, textAlignVertical: "top" }} />
      </Field>
      <Field label="Location" error={errors.location}>
        <Input value={values.location} onChangeText={set("location")} maxLength={60} />
      </Field>
      <Field label="Website" error={errors.website}>
        <Input value={values.website} onChangeText={set("website")} autoCapitalize="none" keyboardType="url" placeholder="https://" />
      </Field>
      <Button label="Save profile" pending={pending} onPress={save} style={{ alignSelf: "flex-start" }} />

      <View style={{ height: 1, backgroundColor: c.line, marginVertical: 8 }} />
      <T variant="small">Change your username, email, password or photo on the web.</T>
      <Button label="Open account settings" variant="outline" onPress={() => Linking.openURL(`${API_URL}/settings`)} style={{ alignSelf: "flex-start" }} />

      <View style={{ height: 1, backgroundColor: c.line, marginVertical: 8 }} />
      <Button
        label="Log out"
        variant="outline"
        onPress={async () => {
          await authClient.signOut();
          qc.clear();
          router.replace("/");
        }}
        style={{ alignSelf: "flex-start" }}
      />
      <Button
        label="Delete my account"
        variant="danger"
        onPress={() =>
          Alert.alert("Delete your account?", "We'll email you a link to confirm. Nothing is deleted until you click it.", [
            { text: "Cancel", style: "cancel" },
            {
              text: "Email me the link",
              style: "destructive",
              onPress: async () => {
                const { error } = await authClient.deleteUser({ callbackURL: "/" });
                Alert.alert(error ? "Couldn't start deletion" : "Check your email", error?.message);
              },
            },
          ])
        }
        style={{ alignSelf: "flex-start" }}
      />
      <T variant="muted" style={{ marginTop: 24 }} onPress={() => Linking.openURL("https://blumesocial.in")}>
        Made by Blume Social
      </T>
    </ScrollView>
  );
}
