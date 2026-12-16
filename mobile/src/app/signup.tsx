import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";

import { Button, Field, Input, T } from "@/components/ui";
import { authClient } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function SignupScreen() {
  const c = useTheme();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit() {
    const local: Record<string, string> = {};
    if (!form.name.trim()) local.name = "Tell us your name.";
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(form.username)) local.username = "3–24 letters, numbers or underscores.";
    if (form.password.length < 8) local.password = "Use at least 8 characters.";
    setErrors(local);
    if (Object.keys(local).length) return;
    setPending(true);
    const { data, error } = await authClient.signUp.email({
      name: form.name.trim(),
      username: form.username.trim().toLowerCase(),
      email: form.email.trim(),
      password: form.password,
      callbackURL: "/",
    });
    setPending(false);
    if (error) {
      const msg = error.message ?? "Couldn't create the account.";
      if (/username/i.test(msg)) setErrors({ username: "That username is taken. Try another." });
      else setErrors({ email: /exist/i.test(msg) ? "There's already an account with this email." : msg });
      return;
    }
    if (data?.token) {
      router.back();
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <ScrollView style={{ backgroundColor: c.paper }} contentContainerStyle={{ padding: 24, gap: 16 }}>
        <T variant="display">One more step</T>
        <T>We sent a confirmation link to {form.email}. Open it, then come back and log in.</T>
        <Button label="Go to log in" size="lg" onPress={() => router.replace("/login")} />
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.paper }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 18 }} keyboardShouldPersistTaps="handled">
        <T variant="display">Join CrunchLy</T>
        <Field label="Name" error={errors.name}>
          <Input value={form.name} onChangeText={set("name")} autoComplete="name" maxLength={50} />
        </Field>
        <Field label="Username" error={errors.username} hint="Your profile link.">
          <Input value={form.username} onChangeText={set("username")} autoCapitalize="none" autoCorrect={false} maxLength={24} />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input value={form.email} onChangeText={set("email")} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        </Field>
        <Field label="Password" error={errors.password} hint="At least 8 characters.">
          <Input value={form.password} onChangeText={set("password")} secureTextEntry autoComplete="new-password" />
        </Field>
        <Button label="Create account" size="lg" pending={pending} onPress={submit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
