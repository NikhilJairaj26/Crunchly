import { router } from "expo-router";
import { useState } from "react";

import type { Kitchen } from "@/shared/types";
import { Button, Field, FormScreen, Input, T } from "@/components/ui";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth";
import { forgetCache } from "@/lib/query";

/** New cooks go through the welcome steps. Everyone else goes back to what they were doing. */
export async function afterSignIn() {
  await forgetCache();
  const kitchen = await api<Kitchen>("/me/kitchen").catch(() => null);
  if (kitchen && !kitchen.onboarded) router.replace("/welcome");
  else if (router.canGoBack()) router.back();
  else router.replace("/");
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(undefined);
    const { error: e } = await authClient.signIn.email({ email: email.trim(), password });
    if (!e) return afterSignIn();
    setPending(false);
    setError(e.status === 403 ? (e.message ?? "You can't log in with this account.") : e.status === 429 ? "Too many attempts. Wait a minute and try again." : e.status === 401 || e.status === 400 ? "That email and password don't match." : "Couldn't reach the kitchen. Check your connection.");
  }

  return (
    <FormScreen>
      <T variant="display" size={46}>
        Welcome back
      </T>
      <Field label="Email">
        <Input value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" returnKeyType="next" accessibilityLabel="Email" />
      </Field>
      <Field label="Password" error={error}>
        <Input value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" returnKeyType="go" onSubmitEditing={submit} accessibilityLabel="Password" invalid={Boolean(error)} />
      </Field>
      <Button size="lg" label="Log in" pending={pending} disabled={!email.trim() || !password} onPress={submit} />
      <Button variant="ghost" label="New here? Join CrunchLy" onPress={() => router.replace("/signup")} />
    </FormScreen>
  );
}
