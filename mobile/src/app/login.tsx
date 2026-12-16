import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { Button, Field, Input, T } from "@/components/ui";
import { authClient } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function LoginScreen() {
  const c = useTheme();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(undefined);
    const { error: err } = await authClient.signIn.email({ email: email.trim(), password });
    setPending(false);
    if (err) {
      setError(
        err.status === 403
          ? "Confirm your email first. We just sent you a fresh link."
          : err.status === 429
            ? "Too many attempts. Wait a minute and try again."
            : "That email and password don't match.",
      );
      return;
    }
    qc.invalidateQueries();
    router.back();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.paper }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 18 }} keyboardShouldPersistTaps="handled">
        <T variant="display">Welcome back</T>
        <Field label="Email">
          <Input value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
        </Field>
        <Field label="Password" error={error}>
          <Input value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" onSubmitEditing={submit} />
        </Field>
        <Button label="Log in" size="lg" pending={pending} onPress={submit} />
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
          <T variant="small">New here?</T>
          <T variant="label" onPress={() => router.replace("/signup")} style={{ textDecorationLine: "underline" }}>
            Create an account
          </T>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
