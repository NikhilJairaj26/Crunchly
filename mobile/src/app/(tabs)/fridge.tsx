import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Camera, X } from "phosphor-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, RefreshControl, View } from "react-native";

import { pantryItem, searchPantry, type PantryCategory } from "@/shared/pantry";
import type { FridgeMatch } from "@/shared/types";
import { GridSkeleton } from "@/components/lists";
import { PacketLink } from "@/components/packet";
import { choosePhoto } from "@/components/photo";
import { TopBar } from "@/components/top-bar";
import { Button, Failed, FormScreen, Input, T } from "@/components/ui";
import { api, errorText, sendFile } from "@/lib/api";
import { useAppInfo, useKitchen, usePull, useSignedIn, useViewer } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

const COMMON = ["egg", "onion", "tomato", "rice", "potato", "curd", "bread", "milk", "atta", "dal", "noodles", "paneer", "lemon", "green-chilli", "garlic", "ginger"];
const GUEST = "crunchly.fridge";
const label = (k: string) => pantryItem(k)?.label ?? k;

/** One colour for each kind of food, the same as the magnets on the web. */
const MAGNET: Record<PantryCategory, [string, string]> = {
  veg: ["#1f6b3b", "#ffffff"],
  fruit: ["#ffc531", "#17130f"],
  dairy: ["#cfdcf5", "#17130f"],
  protein: ["#7a2148", "#ffffff"],
  grain: ["#f5b9a3", "#17130f"],
  pantry: ["#22408c", "#ffffff"],
  spice: ["#cf2e1c", "#ffffff"],
};

function Magnet({ item, onPress, add }: { item: string; onPress: () => void; add?: boolean }) {
  const c = useTheme();
  const [bg, fg] = add ? [c.counter, c.ink] : MAGNET[pantryItem(item)?.category ?? "pantry"];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={add ? `Add ${label(item)}` : `Take ${label(item)} out of the fridge`} onPress={onPress} hitSlop={3} style={({ pressed }) => ({ minHeight: 40, flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 9, paddingHorizontal: 12, backgroundColor: bg, opacity: pressed ? 0.7 : 1 })}>
      <T variant="bold" size={15.5} color={fg}>
        {add ? `+ ${label(item)}` : label(item)}
      </T>
      {add ? null : <X size={14} color={fg} weight="bold" />}
    </Pressable>
  );
}

export default function Fridge() {
  const { viewer, isPending } = useViewer();
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="In my fridge" />
      {isPending ? null : <Board key={viewer?.id ?? "guest"} member={Boolean(viewer)} userId={viewer?.id ?? null} />}
    </View>
  );
}

function Board({ member, userId }: { member: boolean; userId: string | null }) {
  const c = useTheme();
  const qc = useQueryClient();
  const signedIn = useSignedIn();
  const aiOn = useAppInfo()?.aiEnabled !== false;
  const kitchen = useKitchen().data;
  const key = useMemo(() => ["fridge", userId], [userId]);
  const [q, setQ] = useState("");
  const [scanning, setScanning] = useState(false);
  const [found, setFound] = useState<{ items: string[]; unknown: string[] } | null>(null);
  const saving = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fridge = useQuery({
    queryKey: key,
    queryFn: async () => {
      if (member) return (await api<{ items: string[] }>("/me/fridge")).items;
      const raw: unknown = JSON.parse((await AsyncStorage.getItem(GUEST)) ?? "[]");
      return Array.isArray(raw) ? raw.filter((k): k is string => typeof k === "string" && Boolean(pantryItem(k))) : [];
    },
  });
  const items = fridge.data ?? [];

  // What you tapped last is saved even if you leave the tab straight away.
  const latest = useRef<string[] | null>(null);
  const save = useRef(async () => {});
  useEffect(() => {
    save.current = async () => {
      const next = latest.current;
      if (!next) return;
      latest.current = null;
      if (!member) return void AsyncStorage.setItem(GUEST, JSON.stringify(next));
      await api("/me/fridge", { method: "PUT", json: { items: next } }).catch((e) => toast.error(errorText(e, "Couldn't save your fridge.")));
    };
  });
  useEffect(
    () => () => {
      clearTimeout(saving.current);
      void save.current();
    },
    [],
  );

  function put(next: string[]) {
    Haptics.selectionAsync();
    void qc.cancelQueries({ queryKey: key });
    qc.setQueryData(key, next);
    latest.current = next;
    clearTimeout(saving.current);
    saving.current = setTimeout(() => void save.current(), 500);
  }
  const add = (keys: string[]) => put([...new Set([...items, ...keys])]);

  const sorted = [...items].sort().join(",");
  const matches = useQuery({
    queryKey: ["matches", userId, sorted, kitchen?.diet, kitchen?.gear.join()],
    queryFn: () => api<{ items: FridgeMatch[] }>("/fridge/matches", { method: "POST", json: { items: sorted.split(",") } }),
    enabled: Boolean(sorted),
    placeholderData: (d) => d,
  });
  const pull = usePull("fridge", "matches", "kitchen");
  const shown = sorted ? (matches.data?.items ?? []) : [];
  const results = q.trim() ? searchPantry(q, 7).filter((p) => !items.includes(p.key)) : [];
  const quick = COMMON.filter((k) => !items.includes(k)).slice(0, 10);

  const scan = () =>
    signedIn(() =>
      choosePhoto(async (uri) => {
        setScanning(true);
        setFound(null);
        try {
          const r = await sendFile<{ items: string[]; unknown: string[] }>("/fridge/scan", "photo", { uri, name: "fridge.jpg", type: "image/jpeg" });
          if (r.items.length) setFound(r);
          else toast("Couldn't spot anything we know. Try a closer photo, or type them in.");
        } catch (e) {
          toast.error(errorText(e, "Couldn't read that photo. Try again in better light."));
        } finally {
          setScanning(false);
        }
      }, 1024),
    );

  const group = (title: string, hint: string, list: FridgeMatch[]) =>
    list.length ? (
      <View key={title}>
        <T variant="title" size={22}>
          {title}
        </T>
        <T variant="small" size={15.5} style={{ marginBottom: 11 }}>
          {hint}
        </T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 18 }}>
          {list.map((m) => (
            <PacketLink key={m.recipe.id} dish={m.recipe} style={{ width: "48.3%" }}>
              <T variant="small" style={{ marginTop: 6 }}>
                <T variant="bold" size={14.5} color={c.basil}>
                  You have
                </T>{" "}
                {m.have.map(label).join(", ")}
              </T>
              {m.missing.length ? (
                <T variant="small">
                  <T variant="bold" size={14.5} color={c.beet}>
                    Still need
                  </T>{" "}
                  {m.missing.map(label).join(", ")}
                </T>
              ) : null}
            </PacketLink>
          ))}
        </View>
      </View>
    ) : null;

  return (
    <FormScreen refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={c.ink2} />}>
      <View style={{ backgroundColor: c.wash, borderRadius: 20, padding: 15, gap: 14 }}>
        <View style={{ gap: 4 }}>
          <Input value={q} onChangeText={setQ} placeholder="Add eggs, paneer, leftover rice…" accessibilityLabel="Add an ingredient" autoCorrect={false} returnKeyType="done" submitBehavior="submit" onSubmitEditing={() => {
            if (!results[0]) return;
            add([results[0].key]);
            setQ("");
          }} />
          {results.map((p) => (
            <Pressable key={p.key} accessibilityRole="button" onPress={() => {
              add([p.key]);
              setQ("");
            }} style={{ minHeight: 46, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 12 }}>
              <View style={{ width: 13, height: 13, borderRadius: 4, backgroundColor: MAGNET[p.category][0] }} />
              <T variant="label">{p.label}</T>
            </Pressable>
          ))}
          {q.trim().length > 1 && !results.length ? <T variant="small" style={{ padding: 8 }}>We don&apos;t know “{q.trim()}” yet. Try a simpler name, like “chicken” or “spinach”.</T> : null}
        </View>

        {fridge.isError ? (
          <Failed error={fridge.error} onRetry={() => fridge.refetch()} />
        ) : items.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {items.map((k) => (
              <Magnet key={k} item={k} onPress={() => put(items.filter((x) => x !== k))} />
            ))}
          </View>
        ) : fridge.data ? (
          <T color={c.ink2}>Go and look. Half an onion counts.</T>
        ) : null}

        {aiOn ? <Button variant="outline" label={scanning ? "Reading your photo…" : "Scan a photo of your fridge"} pending={scanning} icon={(fg) => <Camera size={20} color={fg} />} onPress={scan} /> : null}
        {found ? (
          <View style={{ backgroundColor: c.counter, borderRadius: 14, padding: 14, gap: 11 }}>
            <T variant="bold">Spotted in your photo</T>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {found.items.map((k) => (
                <Magnet key={k} item={k} onPress={() => setFound({ ...found, items: found.items.filter((x) => x !== k) })} />
              ))}
            </View>
            {found.unknown.length ? <T variant="small">Also saw {found.unknown.join(", ")}, which we don&apos;t match yet.</T> : null}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button size="sm" label="Put them in" disabled={!found.items.length} onPress={() => {
                add(found.items);
                setFound(null);
              }} />
              <Button size="sm" variant="ghost" label="Never mind" onPress={() => setFound(null)} />
            </View>
          </View>
        ) : null}

        {fridge.data && quick.length ? (
          <View style={{ gap: 9 }}>
            <T variant="label" size={15} color={c.ink2}>
              Quick add
            </T>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {quick.map((k) => (
                <Magnet key={k} item={k} add onPress={() => add([k])} />
              ))}
            </View>
          </View>
        ) : null}
        {items.length ? <Button size="sm" variant="ghost" label="Empty the fridge" onPress={() => put([])} style={{ alignSelf: "flex-start", marginLeft: -13 }} /> : null}
      </View>

      <View>
        <T variant="display" size={32}>
          What you can cook
        </T>
        <T variant="small" style={{ marginTop: 5 }}>
          Salt, oil, basic spices and garnishes are assumed.{" "}
          {member ? (
            <T variant="label" size={14.5} onPress={() => router.push("/kitchen")} style={{ textDecorationLine: "underline" }}>
              {kitchen?.gear.length || (kitchen && kitchen.diet !== "any") ? "Matched to your kitchen" : "Tell us your kitchen setup"}
            </T>
          ) : null}
        </T>
      </View>
      {!sorted ? (
        <T color={c.ink2}>Put something in and what you can make without leaving the house shows up here.</T>
      ) : matches.isPending ? (
        <GridSkeleton />
      ) : matches.isError ? (
        <Failed error={matches.error} onRetry={() => matches.refetch()} />
      ) : shown.length ? (
        <View style={{ gap: 30, opacity: matches.isPlaceholderData ? 0.6 : 1 }}>
          {group("Ready to cook", "You have everything", shown.filter((m) => !m.missing.length))}
          {group("Missing one thing", "A quick shop, or a swap", shown.filter((m) => m.missing.length === 1))}
          {group("Missing two or three", "Worth a trip to the shop", shown.filter((m) => m.missing.length > 1))}
        </View>
      ) : (
        <View style={{ gap: 12, alignItems: "flex-start" }}>
          <T variant="title">Not enough for a meal yet.</T>
          <T color={c.ink2}>Is there rice? Eggs, onions, bread? Most dinners start with one of those.</T>
          <Button variant="outline" label="Ask the kitchen" onPress={() => signedIn(() => router.push("/ask"))} />
        </View>
      )}
    </FormScreen>
  );
}
