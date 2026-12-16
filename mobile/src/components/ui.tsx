import { ActivityIndicator, Pressable, Text, TextInput, View, type PressableProps, type TextInputProps, type TextProps, type ViewStyle } from "react-native";

import { fonts, useTheme } from "@/lib/theme";

type Variant = "body" | "small" | "label" | "title" | "display" | "muted";

export function T({ variant = "body", style, ...props }: TextProps & { variant?: Variant }) {
  const c = useTheme();
  const styles = {
    body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: c.ink },
    small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: c.ink2 },
    muted: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: c.ink3 },
    label: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: c.ink },
    title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 26, letterSpacing: -0.4, color: c.ink },
    display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 36, letterSpacing: -0.8, color: c.ink },
  }[variant];
  return <Text {...props} style={[styles, style]} />;
}

type ButtonProps = PressableProps & {
  label: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  pending?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  size?: "md" | "lg";
};

export function Button({ label, variant = "primary", pending, icon, style, size = "md", disabled, ...props }: ButtonProps) {
  const c = useTheme();
  const bg = { primary: c.basil, secondary: c.wash, outline: "transparent", ghost: "transparent", danger: c.beet }[variant];
  const fg = { primary: c.basilInk, secondary: c.ink, outline: c.ink, ghost: c.ink2, danger: "#fff" }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || pending, busy: pending }}
      disabled={disabled || pending}
      style={({ pressed }) => [
        {
          height: size === "lg" ? 52 : 44,
          paddingHorizontal: size === "lg" ? 24 : 18,
          borderRadius: 999,
          backgroundColor: bg,
          borderWidth: variant === "outline" ? 1 : 0,
          borderColor: c.line,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
      {...props}
    >
      {pending ? <ActivityIndicator color={fg} /> : icon}
      <Text style={{ fontFamily: fonts.semibold, fontSize: size === "lg" ? 17 : 15, color: fg }}>{label}</Text>
    </Pressable>
  );
}

export function Input({ style, ...props }: TextInputProps) {
  const c = useTheme();
  return (
    <TextInput
      placeholderTextColor={c.ink3}
      style={[
        {
          minHeight: 48,
          borderWidth: 1,
          borderColor: c.line,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontFamily: fonts.regular,
          fontSize: 16,
          color: c.ink,
          backgroundColor: c.paper,
        },
        style,
      ]}
      {...props}
    />
  );
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <T variant="label" style={{ fontSize: 14 }}>
        {label}
      </T>
      {children}
      {error ? <T style={{ color: c.beet, fontSize: 14 }}>{error}</T> : hint ? <T variant="muted">{hint}</T> : null}
    </View>
  );
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ borderWidth: 1, borderStyle: "dashed", borderColor: c.line, borderRadius: 22, padding: 28, alignItems: "center", gap: 8 }}>
      <T variant="title" style={{ textAlign: "center" }}>
        {title}
      </T>
      {body ? <T variant="small" style={{ textAlign: "center" }}>{body}</T> : null}
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </View>
  );
}

export function Loading() {
  const c = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 40 }}>
      <ActivityIndicator color={c.basil} />
    </View>
  );
}
