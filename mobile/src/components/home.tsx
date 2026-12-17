import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ArrowsClockwise, CaretDown, Check, CookingPot, CurrencyInr, House, Timer, UserCircle } from "phosphor-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { dishColour } from "@/shared/covers";
import { whenInWords } from "@/shared/format";
import type { CookLog, RecipeCard } from "@/shared/types";
import { api } from "@/lib/api";
import { GUTTER, useTheme } from "@/lib/theme";
import { MiniRecipe, recipePath } from "./packet";
import { Button, Chip, Strip, T } from "./ui";

const first = (name: string) => name.split(" ")[0];
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

/** What someone put on a plate: the photo on a round plate in the dish's colour. */
export function Plate({ log, size }: { log: Pick<CookLog, "photoUrl" | "recipe">; size: number }) {
  const c = useTheme();
  const { bg, fg } = dishColour(log.recipe.title, log.recipe.slug);
  const src = log.photoUrl ?? log.recipe.coverUrl;
  const rim = Math.max(3, size * 0.045);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, padding: rim }}>
      <View style={{ flex: 1, borderRadius: size / 2, overflow: "hidden", borderWidth: 2.5, borderColor: c.counter, alignItems: "center", justifyContent: "center" }}>
        {src ? <Image alt="" source={src} cachePolicy="memory-disk" contentFit="cover" style={{ width: "100%", height: "100%" }} /> : <CookingPot size={size * 0.36} color={fg} weight="fill" />}
      </View>
    </View>
  );
}

/** What people cooked lately. Each one opens the recipe. */
export function Plates({ logs, size = 84 }: { logs: CookLog[]; size?: number }) {
  if (!logs.length) return null;
  return (
    <Strip gap={14}>
      {logs.map((l) => (
        <Pressable key={l.id} accessibilityRole="link" accessibilityLabel={`${l.cook.name} made ${l.recipe.title}`} onPress={() => router.push(recipePath(l.recipe.slug))} style={{ width: size + 4, alignItems: "center" }}>
          <Plate log={l} size={size} />
          <T variant="bold" size={14} numberOfLines={1} style={{ marginTop: 5 }}>
            {first(l.cook.name)}
          </T>
          <T variant="small" size={12.5} numberOfLines={1} style={{ lineHeight: 16 }}>
            made {lower(l.recipe.title)}
          </T>
        </Pressable>
      ))}
    </Strip>
  );
}

/** The front door when you're signed out: what people actually cooked. */
export function Hero({ made }: { made: CookLog[] }) {
  return (
    <View style={{ gap: 16, paddingTop: 8 }}>
      <T variant="display" size={56} style={{ letterSpacing: -3.2, lineHeight: 54 }}>
        What are you having tonight?
      </T>
      <T variant="small" size={17.5}>
        {made.length ? (
          <>
            {made.slice(0, 2).map((m) => (
              <T key={m.id} variant="small" size={17.5}>
                {first(m.cook.name)} made{" "}
                <T variant="label" size={17.5} onPress={() => router.push(recipePath(m.recipe.slug))} style={{ textDecorationLine: "underline" }}>
                  {lower(m.recipe.title)}
                </T>{" "}
                {whenInWords(m.createdAt)}.{" "}
              </T>
            ))}
            There&apos;s a place for yours.
          </>
        ) : (
          "Dal for the third night running still counts. Put it here, with how you make it."
        )}
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <Button size="lg" label="Join CrunchLy" onPress={() => router.push("/signup")} />
        <Button size="lg" variant="wash" label="Log in" onPress={() => router.push("/login")} />
      </View>
      <Plates logs={made} size={104} />
    </View>
  );
}

export type Filters = { time?: "15" | "30" | "slow"; budget?: boolean; few?: boolean; tag?: string; fit: boolean };

export function filterQuery(f: Filters, kitchenSet: boolean) {
  const q = new URLSearchParams();
  if (f.time) q.set("time", f.time);
  if (f.budget) q.set("budget", "50");
  if (f.few) q.set("few", "1");
  if (f.tag) q.set("tag", f.tag);
  if (kitchenSet && f.fit) q.set("fit", "1");
  return q.toString();
}

export function FeedFilters({ value: f, onChange, kitchenSet, tags }: { value: Filters; onChange: (f: Filters) => void; kitchenSet: boolean; tags: string[] }) {
  const c = useTheme();
  const icon = (Icon: typeof Timer, on?: boolean) => function ChipIcon(fg: string) { return on ? <Check size={15} color={fg} weight="bold" /> : <Icon size={17} color={fg} />; };
  const time = (key: NonNullable<Filters["time"]>, label: string, Icon: typeof Timer) => <Chip key={key} label={label} on={f.time === key} icon={icon(Icon, f.time === key)} onPress={() => onChange({ ...f, time: f.time === key ? undefined : key })} />;
  return (
    <View style={{ gap: 8 }}>
      <Strip>
        {time("15", "15 min", Timer)}
        {time("30", "30 min", Timer)}
        {time("slow", "Slow Sunday", CookingPot)}
        {kitchenSet ? <Chip label="Fits my kitchen" on={f.fit} icon={icon(House, f.fit)} onPress={() => onChange({ ...f, fit: !f.fit })} /> : null}
        <Chip label="Under ₹50" on={f.budget} icon={icon(CurrencyInr, f.budget)} onPress={() => onChange({ ...f, budget: !f.budget })} />
        <Chip label="Serves 1–2" on={f.few} icon={icon(UserCircle, f.few)} onPress={() => onChange({ ...f, few: !f.few })} />
        {f.time || f.budget || f.few || f.tag ? <Button size="sm" variant="ghost" label="Clear" onPress={() => onChange({ fit: f.fit })} /> : null}
      </Strip>
      {tags.length ? (
        <Strip gap={2}>
          {tags.map((t) => {
            const on = f.tag === t;
            return (
              <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: on }} hitSlop={{ top: 4, bottom: 4 }} onPress={() => onChange({ ...f, tag: on ? undefined : t })} style={{ minHeight: 36, justifyContent: "center", borderRadius: 8, paddingHorizontal: 10, backgroundColor: on ? c.accent : "transparent" }}>
                <T variant="label" color={on ? c.accentInk : c.ink2}>
                  {t[0].toUpperCase() + t.slice(1)}
                </T>
              </Pressable>
            );
          })}
        </Strip>
      ) : null}
    </View>
  );
}

const INK = "#17130f";
const QUESTIONS = [
  { key: "minutes", q: "How long have you got?", options: [["15", "15 minutes"], ["30", "Half an hour"], ["60", "An hour"], ["any", "No rush"]] },
  { key: "effort", q: "How much effort?", options: [["lazy", "Barely any"], ["some", "A little"], ["any", "I'm up for it"]] },
  { key: "budget", q: "Spending?", options: [["50", "Under ₹50"], ["100", "Under ₹100"], ["any", "Doesn't matter"]] },
] as const;

/** "What's for dinner?": three taps, three recipes, and a button for three different ones. */
export function Tonight() {
  const c = useTheme();
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<Record<string, string>>({ minutes: "30", effort: "some", budget: "any" });
  const [shuffle, setShuffle] = useState<number | null>(null);
  const picks = useQuery({
    queryKey: ["tonight", answer, shuffle],
    queryFn: () => api<{ items: RecipeCard[] }>(`/tonight?${new URLSearchParams({ ...answer, shuffle: String(shuffle) })}`),
    enabled: shuffle !== null,
    placeholderData: (d) => d,
  });
  const dark = { bg: INK, fg: "#ffffff" };
  return (
    <View style={{ backgroundColor: c.haldi, borderRadius: 18, overflow: "hidden" }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 17 }}>
        <View style={{ flex: 1 }}>
          <T variant="title" size={28} color={INK}>
            What&apos;s for dinner?
          </T>
          <T variant="label" size={15.5} color={INK}>
            Three questions, three ideas.
          </T>
        </View>
        <CaretDown size={20} color={INK} style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }} />
      </Pressable>
      {!open ? null : shuffle === null ? (
        <View style={{ paddingHorizontal: 17, paddingBottom: 18, gap: 15 }}>
          {QUESTIONS.map((q) => (
            <View key={q.key} accessibilityRole="radiogroup" accessibilityLabel={q.q} style={{ gap: 8 }}>
              <T variant="label" color={INK}>
                {q.q}
              </T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                {q.options.map(([value, label]) => {
                  const on = answer[q.key] === value;
                  return (
                    <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setAnswer((a) => ({ ...a, [q.key]: value }))} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 13, borderRadius: 10, backgroundColor: on ? INK : "rgba(0,0,0,0.1)" }}>
                      <T variant="bold" size={15} color={on ? "#ffffff" : INK}>
                        {label}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
          <Button label="Show me three" colors={dark} onPress={() => setShuffle(0)} style={{ alignSelf: "flex-start" }} />
        </View>
      ) : (
        <View style={{ paddingHorizontal: 17, paddingBottom: 18, gap: 9 }}>
          {picks.isError ? (
            <T variant="bold" color={INK}>
              Couldn&apos;t load ideas. Try again.
            </T>
          ) : picks.isPending ? (
            [0, 1, 2].map((i) => <View key={i} style={{ height: 64, borderRadius: 14, backgroundColor: "rgba(0,0,0,0.08)" }} />)
          ) : picks.data.items.length ? (
            picks.data.items.map((r) => <MiniRecipe key={r.id} dish={r} />)
          ) : (
            <T variant="label" color={INK}>
              Nothing fits all three. Try more time or a bigger budget.
            </T>
          )}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 5 }}>
            {picks.isError || picks.data?.items.length ? <Button label={picks.isError ? "Try again" : "Three others"} colors={dark} pending={picks.isFetching} icon={(fg) => <ArrowsClockwise size={18} color={fg} />} onPress={() => (picks.isError ? picks.refetch() : setShuffle((s) => (s ?? 0) + 1))} /> : null}
            <Button label="Change answers" colors={{ bg: "transparent", fg: INK }} onPress={() => setShuffle(null)} />
          </View>
        </View>
      )}
    </View>
  );
}

/** For cooks who haven't said what's in their kitchen yet. */
export function KitchenNudge() {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push("/kitchen")} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.wash, borderRadius: 16, padding: 15 }}>
      <House size={26} color={c.ink} />
      <View style={{ flex: 1 }}>
        <T variant="bold">What&apos;s in your kitchen?</T>
        <T variant="small">No oven? We&apos;ll stop showing you cakes.</T>
      </View>
    </Pressable>
  );
}

export const gutter = { paddingHorizontal: GUTTER };
