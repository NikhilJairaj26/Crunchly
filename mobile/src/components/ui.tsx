import { WarningCircle } from "phosphor-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle, type HostInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts, GUTTER, useTheme } from "@/lib/theme";

const TYPE = {
  body: { fontFamily: fonts.regular, fontSize: 16.5, lineHeight: 24 },
  small: { fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 20 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  bold: { fontFamily: fonts.bold, fontSize: 16.5, lineHeight: 22 },
  title: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 29, letterSpacing: -0.8 },
  display: { fontFamily: fonts.bold, fontSize: 42, lineHeight: 49, letterSpacing: -2 },
} as const;

export type TProps = TextProps & { variant?: keyof typeof TYPE; color?: string; size?: number };

/** All text. `size` keeps headings tight when they need another size. Below 1.16 Android cuts the tails off g and y. */
export function T({ variant = "body", color, size, style, ...props }: TProps) {
  const c = useTheme();
  const big = variant === "title" || variant === "display";
  const sized = size ? { fontSize: size, lineHeight: Math.round(size * (big ? 1.16 : 1.4)), ...(big ? { letterSpacing: -size * 0.04 } : {}) } : null;
  return <Text maxFontSizeMultiplier={big ? 1.2 : 1.6} {...props} style={[TYPE[variant], { color: color ?? (variant === "small" ? c.ink2 : c.ink), includeFontPadding: false }, sized, style]} />;
}

type ButtonProps = Omit<PressableProps, "style" | "children"> & {
  label: string;
  variant?: "primary" | "outline" | "ghost" | "danger" | "wash";
  size?: "sm" | "md" | "lg";
  pending?: boolean;
  icon?: (color: string) => ReactNode;
  style?: StyleProp<ViewStyle>;
  /** For buttons that sit on a coloured packet. */
  colors?: { bg: string; fg: string };
};

export function Button({ label, variant = "primary", size = "md", pending, icon, style, colors, disabled, ...props }: ButtonProps) {
  const c = useTheme();
  const look = {
    primary: { bg: c.accent, fg: c.accentInk, line: c.accent },
    outline: { bg: "transparent", fg: c.ink, line: c.line },
    ghost: { bg: "transparent", fg: c.ink, line: "transparent" },
    wash: { bg: c.wash, fg: c.ink, line: c.wash },
    danger: { bg: "transparent", fg: c.beet, line: c.line },
  }[variant];
  const fg = colors?.fg ?? look.fg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || pending), busy: Boolean(pending) }}
      disabled={disabled || pending}
      {...props}
      hitSlop={size === "sm" ? 5 : undefined}
      style={({ pressed }) => [
        {
          minHeight: size === "sm" ? 36 : size === "lg" ? 54 : 46,
          paddingHorizontal: size === "sm" ? 13 : 18,
          paddingVertical: 6,
          borderRadius: 12,
          borderWidth: 1.5,
          borderColor: colors?.bg ?? look.line,
          backgroundColor: colors?.bg ?? look.bg,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {pending ? <ActivityIndicator size="small" color={fg} /> : icon?.(fg)}
      <T variant="bold" color={fg} size={size === "sm" ? 14.5 : size === "lg" ? 18 : 16} numberOfLines={1} style={{ flexShrink: 1 }}>
        {label}
      </T>
    </Pressable>
  );
}

/** A round 44pt target with just an icon in it. */
export function IconButton({ label, onPress, children, size = 44, style, disabled }: { label: string; onPress: () => void; children: ReactNode; size?: number; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      hitSlop={size < 44 ? (44 - size) / 2 : undefined}
      style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? c.wash2 : "transparent", opacity: disabled ? 0.4 : 1 }, style]}
    >
      {children}
    </Pressable>
  );
}

export function Chip({ label, on, onPress, icon }: { label: string; on?: boolean; onPress: () => void; icon?: (color: string) => ReactNode }) {
  const c = useTheme();
  const fg = on ? c.accentInk : c.ink;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={{ top: 3, bottom: 3 }}
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(on) }}
      style={({ pressed }) => ({ minHeight: 38, flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, paddingHorizontal: 13, backgroundColor: on ? c.accent : pressed ? c.wash2 : c.wash })}
    >
      {icon?.(fg)}
      <T variant="label" size={15} color={fg}>
        {label}
      </T>
    </Pressable>
  );
}

/** A row that scrolls sideways, from one edge of the screen to the other. */
export function Strip({ children, gap = 8, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={[{ marginHorizontal: -GUTTER, flexGrow: 0 }, style]} contentContainerStyle={{ gap, paddingHorizontal: GUTTER, alignItems: "flex-start" }}>
      {children}
    </ScrollView>
  );
}

export function Input({ style, invalid, unsure, ...props }: TextInputProps & { invalid?: boolean; unsure?: boolean }) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={c.ink3}
      cursorColor={c.ink}
      selectionColor={c.haldi}
      maxFontSizeMultiplier={1.4}
      {...props}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
      style={[
        {
          minHeight: 48,
          borderRadius: 12,
          borderWidth: 1.5,
          borderColor: invalid ? c.beet : focused ? c.ink : unsure ? c.haldi : c.line,
          backgroundColor: c.paper,
          color: c.ink,
          fontFamily: fonts.regular,
          fontSize: 16.5,
          paddingHorizontal: 14,
          paddingVertical: 10,
          ...(props.multiline ? { textAlignVertical: "top", lineHeight: 23 } : {}),
        },
        style,
      ]}
    />
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <T variant="label">{label}</T>
      {children}
      {error ? (
        <View style={{ flexDirection: "row", gap: 5, alignItems: "center" }} accessibilityLiveRegion="polite">
          <WarningCircle size={16} color={c.beet} weight="fill" />
          <T variant="small" color={c.beet} style={{ flex: 1 }}>
            {error}
          </T>
        </View>
      ) : hint ? (
        <T variant="small">{hint}</T>
      ) : null}
    </View>
  );
}

export function Empty({ title, children, action }: { title: string; children?: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={{ paddingVertical: 28, gap: 8, alignItems: "flex-start" }}>
      <T variant="title" size={28}>
        {title}
      </T>
      {children ? <T variant="small" size={16}>{children}</T> : null}
      {action ? <Button label={action.label} onPress={action.onPress} style={{ marginTop: 8 }} /> : null}
    </View>
  );
}

/** Says what went wrong and offers another go. */
export function Failed({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const offline = (error as { status?: number } | null)?.status === 0;
  return (
    <Empty title={offline ? "No signal" : "That didn't load"} action={{ label: "Try again", onPress: onRetry }}>
      {offline ? "Recipes you've opened before still work." : "It might be us. Give it another go."}
    </Empty>
  );
}

/** A grey shape the size of what's coming, so nothing jumps when it arrives. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  const [fade] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.timing(fade, { toValue: 0.5, duration: 800, useNativeDriver: true }), Animated.timing(fade, { toValue: 1, duration: 800, useNativeDriver: true })]));
    loop.start();
    return () => loop.stop();
  }, [fade]);
  return <Animated.View style={[{ backgroundColor: c.wash, borderRadius: 14, opacity: fade }, style]} />;
}

export function RowsSkeleton({ n = 6 }: { n?: number }) {
  return (
    <View style={{ gap: 18, paddingTop: 8 }} accessibilityLabel="Loading">
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <Skeleton style={{ width: 46, height: 46, borderRadius: 23 }} />
          <View style={{ flex: 1, gap: 7 }}>
            <Skeleton style={{ height: 16, width: "70%" }} />
            <Skeleton style={{ height: 13, width: "45%" }} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** A scrolling screen whose fields stay above the keyboard. */
export function FormScreen({ children, footer, contentContainerStyle, ...props }: ScrollViewProps & { footer?: ReactNode }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const box = useRef<HostInstance>(null);
  const [top, setTop] = useState(0);
  return (
    <View ref={box} style={{ flex: 1, backgroundColor: c.counter }} onLayout={() => box.current?.measureInWindow((_x, y) => setTop(y))}>
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={top} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" {...props} contentContainerStyle={[{ padding: GUTTER, gap: 20, paddingBottom: (footer ? 16 : insets.bottom) + 24 }, contentContainerStyle]}>
          {children}
        </ScrollView>
        {footer ? <View style={{ borderTopWidth: 1, borderColor: c.line, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 10) }}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

/** The underlined tabs used on the feed and profiles. */
export function Tabs<K extends string>({ items, value, onChange }: { items: readonly (readonly [K, string])[]; value: K; onChange: (k: K) => void }) {
  const c = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 22, borderBottomWidth: 1, borderColor: c.line }}>
      {items.map(([key, label]) => (
        <Pressable key={key} onPress={() => onChange(key)} accessibilityRole="tab" accessibilityState={{ selected: value === key }} style={{ minHeight: 44, justifyContent: "flex-end", paddingBottom: 9, marginBottom: -1, borderBottomWidth: 3, borderColor: value === key ? c.ink : "transparent" }}>
          <T variant="title" size={21} color={value === key ? c.ink : c.ink2}>
            {label}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
