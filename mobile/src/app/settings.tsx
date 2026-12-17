import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { CaretRight } from "phosphor-react-native";
import { useState } from "react";
import { Linking, Pressable, View } from "react-native";

import type { UserSummary } from "@/shared/types";
import { Sheet } from "@/components/sheet";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button, Field, FormScreen, Input, T } from "@/components/ui";
import { UserRow } from "@/components/user-row";
import { api, errorText } from "@/lib/api";
import { authClient } from "@/lib/auth";
import { API_URL } from "@/lib/config";
import { useViewer } from "@/lib/hooks";
import { forgetCache } from "@/lib/query";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { APP_VERSION } from "@/lib/updates";

function Row({ label, hint, onPress }: { label: string; hint?: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ minHeight: 58, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderColor: c.line, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flex: 1, paddingVertical: 8 }}>
        <T variant="label">{label}</T>
        {hint ? <T variant="small">{hint}</T> : null}
      </View>
      <CaretRight size={18} color={c.ink3} />
    </Pressable>
  );
}

export default function Settings() {
  const c = useTheme();
  const qc = useQueryClient();
  const { viewer } = useViewer();
  const [panel, setPanel] = useState<"password" | "delete" | null>(null);
  const [leaving, setLeaving] = useState(false);
  const blocked = useQuery({ queryKey: ["blocked", viewer?.id], queryFn: () => api<{ items: UserSummary[] }>("/me/blocked"), enabled: Boolean(viewer) }).data?.items ?? [];
  if (!viewer) return <SignInPrompt title="Settings" body="Log in to change your settings." />;

  async function logOut() {
    setLeaving(true);
    const { error } = await authClient.signOut();
    if (error) {
      setLeaving(false);
      return toast.error("Couldn't log out. Check your connection.");
    }
    router.dismissTo("/");
    await forgetCache();
  }

  return (
    <FormScreen contentContainerStyle={{ gap: 28 }}>
      <View>
        <Row label="Edit profile" hint={`@${viewer.username}`} onPress={() => router.push("/edit-profile")} />
        <Row label="Your kitchen" hint="What you cook with and what you eat" onPress={() => router.push("/kitchen")} />
        <Row label="Password" hint={`Signed in as ${viewer.email}`} onPress={() => setPanel("password")} />
        <Row label="Open CrunchLy on the web" onPress={() => Linking.openURL(API_URL)} />
      </View>
      <View>
        <T variant="title" size={21}>
          Blocked cooks
        </T>
        {blocked.length ? (
          blocked.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              right={
                <Button
                  size="sm"
                  variant="outline"
                  label="Unblock"
                  onPress={() =>
                    api(`/users/${u.username}/block`, { method: "DELETE" })
                      .then(() => qc.invalidateQueries())
                      .catch((e) => toast.error(errorText(e)))
                  }
                />
              }
            />
          ))
        ) : (
          <T color={c.ink2}>You haven&apos;t blocked anyone.</T>
        )}
      </View>
      <View style={{ gap: 10 }}>
        <Button variant="outline" label="Log out" onPress={logOut} pending={leaving} />
        <Button variant="danger" label="Delete my account" onPress={() => setPanel("delete")} />
      </View>
      <T variant="small" onPress={() => Linking.openURL("https://blumesocial.in")}>
        Made by Blume Social. Version {APP_VERSION}
      </T>
      {panel === "password" ? <Password onClose={() => setPanel(null)} /> : null}
      {panel === "delete" ? <DeleteAccount onClose={() => setPanel(null)} /> : null}
    </FormScreen>
  );
}

function Password({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  async function save() {
    if (next.length < 8) return setError("Use at least 8 characters.");
    setPending(true);
    const { error: e } = await authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true });
    setPending(false);
    if (e) return setError(e.message ?? "Couldn't change it.");
    onClose();
    toast("Password changed. Other devices were logged out.");
  }
  return (
    <Sheet title="Change password" onClose={onClose}>
      <View style={{ gap: 14 }}>
        <Field label="Current password">
          <Input value={current} onChangeText={setCurrent} secureTextEntry autoComplete="current-password" accessibilityLabel="Current password" />
        </Field>
        <Field label="New password" hint="At least 8 characters." error={error}>
          <Input value={next} onChangeText={setNext} secureTextEntry autoComplete="new-password" accessibilityLabel="New password" />
        </Field>
        <Button label="Change password" onPress={save} pending={pending} disabled={!current || !next} />
      </View>
    </Sheet>
  );
}

function DeleteAccount({ onClose }: { onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  async function go() {
    setPending(true);
    const { error: e } = await authClient.deleteUser({ password });
    if (e) {
      setPending(false);
      return setError(e.message ?? "Couldn't delete your account.");
    }
    onClose();
    router.dismissTo("/");
    await forgetCache();
    await authClient.signOut().catch(() => {});
    toast("Your account is deleted.");
  }
  return (
    <Sheet title="Delete your account?" onClose={onClose}>
      <View style={{ gap: 14 }}>
        <T>Your profile, recipes, notes and saves go for good. This can&apos;t be undone.</T>
        <Field label="Type your password to confirm" error={error}>
          <Input value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" accessibilityLabel="Password" />
        </Field>
        <Button variant="danger" label="Delete for good" onPress={go} pending={pending} disabled={!password} />
      </View>
    </Sheet>
  );
}
