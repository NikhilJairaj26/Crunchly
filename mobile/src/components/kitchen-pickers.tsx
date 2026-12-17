import { Check } from "phosphor-react-native";
import { Pressable, View } from "react-native";

import { DIETS, GEAR } from "@/shared/kitchen";
import { useTheme } from "@/lib/theme";
import { T } from "./ui";

function Row({ label, hint, on, onPress, radio }: { label: string; hint?: string; on: boolean; onPress: () => void; radio?: boolean }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole={radio ? "radio" : "checkbox"} accessibilityState={{ checked: on }} onPress={onPress} style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: on ? c.haldi : c.wash }}>
      <View style={{ flex: 1 }}>
        <T variant="bold" color={on ? c.haldiInk : c.ink}>
          {label}
        </T>
        {hint ? (
          <T variant="small" color={on ? c.haldiInk : c.ink2} style={{ lineHeight: 18 }}>
            {hint}
          </T>
        ) : null}
      </View>
      {on ? <Check size={20} color={c.haldiInk} weight="bold" /> : null}
    </Pressable>
  );
}

export function GearPicker({ value, onChange }: { value: string[]; onChange: (g: string[]) => void }) {
  return (
    <View style={{ gap: 8 }}>
      {GEAR.map((g) => {
        const on = value.includes(g.key);
        return <Row key={g.key} label={g.label} hint={g.hint} on={on} onPress={() => onChange(on ? value.filter((x) => x !== g.key) : [...value, g.key])} />;
      })}
    </View>
  );
}

export function DietPicker({ value, onChange }: { value: string; onChange: (d: string) => void }) {
  return (
    <View style={{ gap: 8 }} accessibilityRole="radiogroup">
      {DIETS.map((d) => (
        <Row key={d.key} radio label={d.label} on={value === d.key} onPress={() => onChange(d.key)} />
      ))}
    </View>
  );
}
