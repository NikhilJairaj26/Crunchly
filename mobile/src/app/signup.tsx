import { router } from "expo-router";
import { useState } from "react";

import { Button, Field, FormScreen, Input, T } from "@/components/ui";
import { authClient } from "@/lib/auth";
import { useAppInfo } from "@/lib/hooks";
import { afterSignIn } from "./login";

export default function Signup() {
  const info = useAppInfo();
  const [f, setF] = useState({ name: "", username: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function submit() {
    const bad: Record<string, string> = {};
    if (!f.name.trim()) bad.name = "What should we call you?";
    if (!/^[a-z0-9_]{3,24}$/i.test(f.username.trim())) bad.username = "3–24 letters, numbers or underscores.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) bad.email = "That doesn't look like an email address.";
    if (f.password.length < 8) bad.password = "Use at least 8 characters.";
    setErrors(bad);
    if (Object.keys(bad).length) return;
    setPending(true);
    const { data, error } = await authClient.signUp.email({ name: f.name.trim(), username: f.username.trim().toLowerCase(), email: f.email.trim(), password: f.password });
    if (data?.token) return afterSignIn();
    setPending(false);
    if (!error) return setSent(true);
    const msg = error.message ?? "Couldn't make the account. Check your connection.";
    setErrors(/username/i.test(msg) ? { username: "That username is taken. Try another." } : { email: /exist/i.test(msg) ? "There's already an account with this email." : msg });
  }

  if (info && !info.signupsOpen)
    return (
      <FormScreen>
        <T variant="display">The table&apos;s full</T>
        <T>We&apos;re not taking new cooks right now. Try again soon.</T>
        <Button variant="outline" label="Been here before? Log in" onPress={() => router.replace("/login")} />
      </FormScreen>
    );
  if (sent)
    return (
      <FormScreen>
        <T variant="display">Check your email</T>
        <T>We sent a link to {f.email}. Open it, then come back and log in.</T>
        <Button size="lg" label="Log in" onPress={() => router.replace("/login")} />
      </FormScreen>
    );
  return (
    <FormScreen>
      <T variant="display" size={46}>
        Pull up a chair
      </T>
      <Field label="Name" error={errors.name}>
        <Input value={f.name} onChangeText={set("name")} autoComplete="name" maxLength={50} accessibilityLabel="Name" invalid={Boolean(errors.name)} />
      </Field>
      <Field label="Username" hint="Your profile link. You can change it later." error={errors.username}>
        <Input value={f.username} onChangeText={set("username")} autoCapitalize="none" autoCorrect={false} autoComplete="username-new" maxLength={24} accessibilityLabel="Username" invalid={Boolean(errors.username)} />
      </Field>
      <Field label="Email" error={errors.email}>
        <Input value={f.email} onChangeText={set("email")} autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" accessibilityLabel="Email" invalid={Boolean(errors.email)} />
      </Field>
      <Field label="Password" hint="At least 8 characters." error={errors.password}>
        <Input value={f.password} onChangeText={set("password")} secureTextEntry autoComplete="new-password" accessibilityLabel="Password" invalid={Boolean(errors.password)} onSubmitEditing={submit} />
      </Field>
      <Button size="lg" label="Join CrunchLy" pending={pending} onPress={submit} />
      <Button variant="ghost" label="Been here before? Log in" onPress={() => router.replace("/login")} />
    </FormScreen>
  );
}
