import { useState } from "react";
import { router } from "expo-router";
import { CookingPot } from "phosphor-react-native";
import { Pressable, View } from "react-native";

import { whenInWords } from "@/shared/format";
import type { CookLog } from "@/shared/types";
import { useTheme } from "@/lib/theme";
import { Plate } from "./home";
import { MadeItTag, recipePath } from "./packet";
import { T } from "./ui";

/** One "I made this": the plate, how it went, and whose recipe it was. */
export function CookRow({ log }: { log: CookLog }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push(recipePath(log.recipe.slug))} style={{ flexDirection: "row", gap: 14, paddingVertical: 14 }}>
      <Plate log={log} size={82} />
      <View style={{ flex: 1, justifyContent: "center" }}>
        <T variant="title" size={20}>
          {log.recipe.title}
        </T>
        {log.note ? (
          <T numberOfLines={4} style={{ marginTop: 3 }}>
            {log.note}
          </T>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 }}>
          <MadeItTag />
          <T variant="small">{whenInWords(log.createdAt)}</T>
        </View>
      </View>
    </Pressable>
  );
}

/** YYYY-MM-DD in India, matching how the server counts cooked days. */
const dayIn = (ms: number) => new Date(ms + 5.5 * 3600_000).toISOString().slice(0, 10);
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The last seven days as seven plates. A plate is filled on days they cooked something. */
export function WeekPlates({ days, name, isMe }: { days: string[]; name: string; isMe: boolean }) {
  const c = useTheme();
  const [now] = useState(() => Date.now());
  const week = Array.from({ length: 7 }, (_, i) => {
    const iso = dayIn(now - (6 - i) * 86_400_000);
    return { iso, label: i === 6 ? "Today" : DAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()] };
  });
  const count = week.filter((d) => days.includes(d.iso)).length;
  const who = name.split(" ")[0];
  const line =
    count === 0
      ? isMe
        ? "Seven empty plates. Cook something and tap “I made this”."
        : `${who} hasn't logged a meal this week.`
      : `${isMe ? "You cooked" : `${who} cooked`} ${count === 7 ? "every day" : `${count} ${count === 1 ? "day" : "days"}`} this week.`;
  return (
    <View accessible accessibilityLabel={line}>
      <View style={{ flexDirection: "row", gap: 7 }}>
        {week.map((d) => {
          const on = days.includes(d.iso);
          return (
            <View key={d.iso} style={{ flex: 1, alignItems: "center", gap: 4 }}>
              <View style={{ width: "100%", aspectRatio: 1, borderRadius: 99, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.haldi : "transparent", borderWidth: on ? 0 : 2, borderColor: c.wash2 }}>{on ? <CookingPot size={19} color={c.haldiInk} weight="fill" /> : null}</View>
              <T variant="small" size={12.5} maxFontSizeMultiplier={1.1} numberOfLines={1}>
                {d.label}
              </T>
            </View>
          );
        })}
      </View>
      <T variant="small" size={15.5} style={{ marginTop: 8 }}>
        {line}
      </T>
    </View>
  );
}
