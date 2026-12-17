import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Check, Plus, ShareNetwork } from "phosphor-react-native";
import { useDeferredValue, useState } from "react";
import { Pressable, ScrollView, Share, View } from "react-native";

import type { UserSummary } from "@/shared/types";
import { api, errorText } from "@/lib/api";
import { patchRecipe } from "@/lib/mutations";
import { openSheet, useSheet, type SheetState } from "@/lib/sheets";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { Sheet } from "./sheet";
import { Button, Input, RowsSkeleton, T } from "./ui";
import { UserRow } from "./user-row";

const close = () => openSheet(null);

/** Lives once at the top of the app and shows whichever sheet was asked for. */
export function SheetHost() {
  const s = useSheet();
  if (!s) return null;
  if (s.kind === "send") return <SendTo {...s} />;
  if (s.kind === "save") return <Shelves recipeId={s.recipeId} />;
  if (s.kind === "report") return <Report {...s} />;
  return <Menu {...s} />;
}

type Of<K extends SheetState["kind"]> = Extract<SheetState, { kind: K }>;

function Menu({ title, items }: Of<"menu">) {
  const c = useTheme();
  return (
    <Sheet title={title} onClose={close}>
      {items.map((i) => (
        <Pressable
          key={i.label}
          accessibilityRole="menuitem"
          onPress={() => {
            close();
            i.onPress();
          }}
          style={({ pressed }) => ({ minHeight: 52, justifyContent: "center", borderRadius: 10, paddingHorizontal: 10, marginHorizontal: -10, backgroundColor: pressed ? c.wash : "transparent" })}
        >
          <T variant="label" size={17.5} color={i.danger ? c.beet : c.ink}>
            {i.label}
          </T>
        </Pressable>
      ))}
    </Sheet>
  );
}

/** "Send to...": pick the cooks, add a line if you like. */
function SendTo({ what, title, link }: Of<"send">) {
  const c = useTheme();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [words, setWords] = useState("");
  const [sent, setSent] = useState<Record<string, "sending" | "sent">>({});
  const term = useDeferredValue(q.trim());
  const people = useQuery({ queryKey: ["people", term], queryFn: () => api<{ items: UserSummary[] }>(`/me/people?q=${encodeURIComponent(term)}`), placeholderData: (d) => d });

  async function send(u: UserSummary) {
    setSent((s) => ({ ...s, [u.id]: "sending" }));
    try {
      await api(`/messages/${u.username}`, { method: "POST", json: { ...what, body: words.trim() || null } });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSent((s) => ({ ...s, [u.id]: "sent" }));
      qc.invalidateQueries({ queryKey: ["chats"] });
    } catch (e) {
      setSent((s) => Object.fromEntries(Object.entries(s).filter(([id]) => id !== u.id)));
      toast.error(errorText(e, "That didn't send. Try again."));
    }
  }

  return (
    <Sheet title={`Send ${title}`} onClose={close}>
      <Input value={q} onChangeText={setQ} placeholder="Find a cook" accessibilityLabel="Find a cook" autoCapitalize="none" autoCorrect={false} maxLength={60} />
      <ScrollView keyboardShouldPersistTaps="handled" style={{ marginVertical: 8, height: 250, flexGrow: 0, flexShrink: 1 }}>
        {people.isPending ? (
          <RowsSkeleton n={3} />
        ) : people.data?.items.length ? (
          people.data.items.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              right={
                sent[u.id] === "sent" ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12 }}>
                    <Check size={18} color={c.basil} weight="bold" />
                    <T variant="bold" color={c.basil}>
                      Sent
                    </T>
                  </View>
                ) : (
                  <Button size="sm" label="Send" accessibilityLabel={`Send to ${u.name}`} pending={sent[u.id] === "sending"} onPress={() => send(u)} />
                )
              }
            />
          ))
        ) : (
          <T variant="small" size={16} style={{ paddingVertical: 20 }}>
            {people.isError ? "That didn't load. Check your connection." : q ? "Nobody by that name." : "Follow a few cooks and they'll be here. Or search for one."}
          </T>
        )}
      </ScrollView>
      <Input value={words} onChangeText={setWords} placeholder="Add a line, if you like" accessibilityLabel="Add a line" maxLength={500} />
      {link ? <Button variant="ghost" label="Share the link instead" icon={(fg) => <ShareNetwork size={20} color={fg} />} onPress={() => Share.share({ message: link })} style={{ marginTop: 6 }} /> : null}
    </Sheet>
  );
}

type Shelf = { id: string; name: string; count: number };

/** Saved. Tick the shelves it belongs on, make a new one, or take it out. */
function Shelves({ recipeId }: { recipeId: string }) {
  const c = useTheme();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const key = ["shelves-of", recipeId];
  const q = useQuery({ queryKey: key, queryFn: () => api<{ items: Shelf[]; selected: string[] }>(`/recipes/${recipeId}/collections`) });
  const on = q.data?.selected ?? [];
  const changed = () => {
    qc.invalidateQueries({ queryKey: ["box"] });
    qc.invalidateQueries({ queryKey: ["shelf"] });
  };

  async function toggle(id: string) {
    const add = !on.includes(id);
    const put = (selected: string[]) => qc.setQueryData(key, (d: typeof q.data) => d && { ...d, selected });
    put(add ? [...on, id] : on.filter((x) => x !== id));
    Haptics.selectionAsync();
    try {
      await api(`/me/collections/${id}/recipes/${recipeId}`, { method: add ? "PUT" : "DELETE" });
      changed();
    } catch (e) {
      put(on);
      toast.error(errorText(e, "Couldn't update that shelf."));
    }
  }

  async function create() {
    setBusy(true);
    try {
      const s = await api<Shelf>("/me/collections", { method: "POST", json: { name: name.trim() } });
      await api(`/me/collections/${s.id}/recipes/${recipeId}`, { method: "PUT" });
      setName("");
      await qc.invalidateQueries({ queryKey: key });
      changed();
    } catch (e) {
      toast.error(errorText(e, "Couldn't make that shelf."));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/recipes/${recipeId}/save`, { method: "DELETE" });
      patchRecipe(qc, recipeId, { savedByMe: false });
      changed();
      toast("Taken out of your Recipe box");
      close();
    } catch (e) {
      toast.error(errorText(e, "Couldn't remove it."));
      setBusy(false);
    }
  }

  return (
    <Sheet title="In your Recipe box" onClose={close}>
      <T variant="small">Also put it on a shelf:</T>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 260, marginVertical: 8, flexGrow: 0 }}>
        {q.isPending ? <RowsSkeleton n={2} /> : null}
        {q.data?.items.map((s) => {
          const checked = on.includes(s.id);
          return (
            <Pressable key={s.id} accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => toggle(s.id)} style={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width: 24, height: 24, borderRadius: 7, alignItems: "center", justifyContent: "center", borderWidth: checked ? 0 : 2, borderColor: c.ink3, backgroundColor: checked ? c.accent : "transparent" }}>{checked ? <Check size={15} color={c.accentInk} weight="bold" /> : null}</View>
              <T variant="label" style={{ flex: 1 }} numberOfLines={1}>
                {s.name}
              </T>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Input value={name} onChangeText={setName} placeholder="New shelf, e.g. Exam week" accessibilityLabel="New shelf name" maxLength={40} style={{ flex: 1 }} onSubmitEditing={() => name.trim() && create()} />
        <Button label="Add" disabled={!name.trim()} pending={busy && Boolean(name.trim())} onPress={create} icon={(fg) => <Plus size={18} color={fg} weight="bold" />} />
      </View>
      <Button variant="danger" label="Take it out of my box" onPress={remove} disabled={busy} style={{ marginTop: 14 }} />
    </Sheet>
  );
}

function Report({ targetType, targetId }: Of<"report">) {
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  async function send() {
    setPending(true);
    try {
      await api("/reports", { method: "POST", json: { targetType, targetId, reason } });
      close();
      toast("Thanks. We'll take a look.");
    } catch (e) {
      toast.error(errorText(e, "Couldn't send the report."));
      setPending(false);
    }
  }
  return (
    <Sheet title="What's wrong?" onClose={close}>
      <T variant="small">Reports are private.</T>
      <Input value={reason} onChangeText={setReason} multiline autoFocus maxLength={500} accessibilityLabel="What's wrong" placeholder="Spam, stolen recipe, harassment…" style={{ minHeight: 100, marginVertical: 12 }} />
      <Button label="Send report" onPress={send} pending={pending} disabled={reason.trim().length < 3} />
    </Sheet>
  );
}
