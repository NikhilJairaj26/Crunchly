import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { BellSlash, Camera, CheckCircle, DotsThree, PaperPlaneRight, X } from "phosphor-react-native";
import { useCallback, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, AppState, FlatList, KeyboardAvoidingView, Pressable, View, type HostInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { coverFor, dishColour } from "@/shared/covers";
import type { Chat as ChatData, ChatMessage } from "@/shared/types";
import { Avatar } from "@/components/avatar";
import { SpoonIcon } from "@/components/icons";
import { MiniRecipe, recipePath } from "@/components/packet";
import { choosePhoto } from "@/components/photo";
import { Button, Empty, Failed, IconButton, Input, RowsSkeleton, T } from "@/components/ui";
import { api, errorText, uploadImage } from "@/lib/api";
import { useAppInfo, useViewer } from "@/lib/hooks";
import { openSheet } from "@/lib/sheets";
import { GUTTER, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

// India time, like the web. Worked out by hand, so it doesn't depend on the phone's date support.
const india = (iso: string) => new Date(new Date(iso).getTime() + 5.5 * 3600_000);
const dayOf = (iso: string) => india(iso).toISOString().slice(0, 10);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function dayLabel(iso: string) {
  const now = Date.now();
  if (dayOf(iso) === dayOf(new Date(now).toISOString())) return "Today";
  if (dayOf(iso) === dayOf(new Date(now - 86_400_000).toISOString())) return "Yesterday";
  const d = india(iso);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}
function clock(iso: string) {
  const d = india(iso);
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

function merge(a: ChatMessage[], b: ChatMessage[]) {
  const byId = new Map([...a, ...b].map((m) => [m.id, m]));
  return [...byId.values()].sort((x, y) => x.createdAt.localeCompare(y.createdAt) || x.id.localeCompare(y.id));
}

export default function ChatScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const { viewer } = useViewer();
  // gcTime 0: a chat is always read fresh, and then kept up to date below.
  const q = useQuery({ queryKey: ["chat", viewer?.id, username], queryFn: () => api<ChatData>(`/messages/${username}`), enabled: Boolean(viewer), gcTime: 0, staleTime: Infinity, refetchOnMount: "always" });
  if (q.data && q.isFetchedAfterMount) return <Chat key={username} initial={q.data} />;
  return <View style={{ padding: GUTTER }}>{q.isError ? (q.error as { status?: number }).status === 404 ? <Empty title="Nobody here">You can&apos;t write to this cook.</Empty> : <Failed error={q.error} onRetry={() => q.refetch()} /> : <RowsSkeleton />}</View>;
}

function Chat({ initial }: { initial: ChatData }) {
  const c = useTheme();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const photosOn = useAppInfo()?.photosOn;
  const [chat, setChat] = useState(initial);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [top, setTop] = useState(0);
  const box = useRef<HostInstance>(null);
  const since = useRef(initial.now);
  const lastActive = useRef(0);
  const other = chat.with;
  const first = other.name.split(" ")[0];
  const path = `/messages/${other.username}`;
  const colour = coverFor(other.username);

  const markRead = useCallback(async () => {
    await api(`${path}/read`, { method: "POST" }).catch(() => {});
    qc.invalidateQueries({ queryKey: ["unread"] });
    qc.invalidateQueries({ queryKey: ["chats"] });
  }, [path, qc]);

  const pull = useCallback(async () => {
    const next = await api<ChatData>(`${path}?since=${encodeURIComponent(since.current)}`);
    since.current = next.now;
    if (next.messages.length) lastActive.current = Date.now();
    if (next.messages.some((m) => !m.mine)) void markRead();
    setChat((x) => ({ ...next, messages: merge(x.messages, next.messages), earlier: x.earlier }));
  }, [path, markRead]);

  // Every 3 seconds while people are talking, every 12 once it's quiet, never when the app is away.
  useFocusEffect(
    useCallback(() => {
      lastActive.current = Date.now();
      void markRead();
      let stopped = false;
      let timer: ReturnType<typeof setTimeout>;
      const loop = async () => {
        if (AppState.currentState === "active") await pull().catch(() => {});
        if (!stopped) timer = setTimeout(loop, Date.now() - lastActive.current < 120_000 ? 3000 : 12_000);
      };
      timer = setTimeout(loop, 3000);
      const sub = AppState.addEventListener("change", (s) => {
        if (s !== "active") return;
        lastActive.current = Date.now();
        clearTimeout(timer);
        void loop();
      });
      return () => {
        stopped = true;
        clearTimeout(timer);
        sub.remove();
      };
    }, [pull, markRead]),
  );

  async function older() {
    if (!chat.earlier || busy) return;
    setBusy(true);
    try {
      const page = await api<ChatData>(`${path}?before=${encodeURIComponent(chat.earlier)}`);
      setChat((x) => ({ ...x, messages: merge(page.messages, x.messages), earlier: page.earlier }));
    } catch (e) {
      toast.error(errorText(e, "Couldn't load older messages."));
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    const body = text.trim();
    if ((!body && !photo) || sending !== null) return;
    const held = { text, photo, replyTo };
    setSending(body || "A photo");
    setText("");
    setPhoto(null);
    setReplyTo(null);
    try {
      await api(path, { method: "POST", json: { body: body || null, photoUrl: held.photo, replyToId: held.replyTo?.id } });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      lastActive.current = Date.now();
      await pull().catch(() => {});
      qc.invalidateQueries({ queryKey: ["chats"] });
    } catch (e) {
      // Nothing they typed is lost.
      setText((t) => t || held.text);
      setPhoto(held.photo);
      setReplyTo(held.replyTo);
      toast.error(errorText(e, "That didn't send. Try again."));
    } finally {
      setSending(null);
    }
  }

  const patch = (id: string, change: Partial<ChatMessage>) => setChat((x) => ({ ...x, messages: x.messages.map((m) => (m.id === id ? { ...m, ...change } : m)) }));
  async function taste(m: ChatMessage) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    patch(m.id, { tasted: !m.tasted });
    await api(`/message/${m.id}/tasted`, { method: m.tasted ? "DELETE" : "PUT" }).catch((e) => {
      patch(m.id, { tasted: m.tasted });
      toast.error(errorText(e));
    });
  }
  async function remove(m: ChatMessage) {
    patch(m.id, { deleted: true, body: null, photoUrl: null, recipe: null, question: null, note: null, replyTo: null, tasted: false });
    try {
      await api(`/message/${m.id}`, { method: "DELETE" });
      qc.invalidateQueries({ queryKey: ["chats"] });
    } catch (e) {
      patch(m.id, m);
      toast.error(errorText(e, "Couldn't delete that."));
    }
  }
  const actions = (m: ChatMessage) => {
    if (m.deleted) return;
    Haptics.selectionAsync();
    openSheet({
      kind: "menu",
      items: [
        ...(m.mine ? [] : [{ label: m.tasted ? "Take back Tasted" : "Tasted", onPress: () => void taste(m) }]),
        { label: "Reply to this", onPress: () => setReplyTo(m) },
        ...(m.mine ? [{ label: "Delete", danger: true, onPress: () => void remove(m) }] : []),
      ],
    });
  };

  async function mute() {
    try {
      await api(`${path}/mute`, { method: chat.muted ? "DELETE" : "PUT" });
      toast(chat.muted ? "You'll hear about new messages again" : "Muted. New messages won't ring the bell");
      setChat((x) => ({ ...x, muted: !chat.muted }));
      qc.invalidateQueries({ queryKey: ["chats"] });
      qc.invalidateQueries({ queryKey: ["unread"] });
    } catch (e) {
      toast.error(errorText(e));
    }
  }
  const block = () =>
    Alert.alert(`Block ${other.name}?`, "Neither of you can write to the other, and this chat disappears from both lists. They aren't told.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Block",
        style: "destructive",
        onPress: () =>
          api(`/users/${other.username}/block`, { method: "PUT" })
            .then(() => {
              toast(`Blocked ${other.name}`);
              router.back();
              qc.invalidateQueries();
            })
            .catch((e) => toast.error(errorText(e, "Couldn't block them."))),
      },
    ]);
  const menu = () =>
    openSheet({
      kind: "menu",
      title: other.name,
      items: [
        ...(chat.id ? [{ label: chat.muted ? "Unmute" : "Mute", onPress: () => void mute() }] : []),
        { label: `Block ${first}`, danger: true, onPress: block },
        ...(chat.id ? [{ label: "Report this chat", danger: true, onPress: () => openSheet({ kind: "report" as const, targetType: "conversation" as const, targetId: chat.id! }) }] : []),
      ],
    });

  const newestFirst = useMemo(() => [...chat.messages].reverse(), [chat.messages]);
  const lastSeen = chat.seenAt ? newestFirst.find((m) => m.mine && !m.deleted && m.createdAt <= chat.seenAt!)?.id : undefined;

  return (
    <View ref={box} style={{ flex: 1 }} onLayout={() => box.current?.measureInWindow((_x, y) => setTop(y))}>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <Pressable accessibilityRole="link" onPress={() => router.push(`/user/${other.username}`)} style={{ flexDirection: "row", alignItems: "center", gap: 9, minHeight: 44 }}>
              <Avatar name={other.name} username={other.username} image={other.image} size={34} />
              <T variant="bold" numberOfLines={1} style={{ maxWidth: 190 }}>
                {other.name}
              </T>
              {chat.muted ? <BellSlash size={16} color={c.ink3} /> : null}
            </Pressable>
          ),
          headerRight: () => (
            <IconButton label="Chat options" onPress={menu}>
              <DotsThree size={28} color={c.ink} weight="bold" />
            </IconButton>
          ),
        }}
      />
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={top} style={{ flex: 1 }}>
        {chat.messages.length || sending !== null ? (
          <FlatList
            inverted
            data={newestFirst}
            keyExtractor={(m) => m.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: GUTTER, paddingVertical: 12 }}
            onEndReached={older}
            onEndReachedThreshold={0.3}
            ListFooterComponent={busy ? <ActivityIndicator color={c.ink2} style={{ margin: 12 }} /> : undefined}
            ListHeaderComponent={
              <View>
                {sending !== null ? (
                  <View style={{ alignSelf: "flex-end", maxWidth: "82%", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: c.wash2, opacity: 0.6, marginTop: 4 }}>
                    <T>{sending}</T>
                  </View>
                ) : null}
                {chat.waiting && newestFirst[0]?.mine ? <T variant="small" style={{ marginTop: 10 }}>{first} doesn&apos;t follow you, so this waits in their Requests until they answer.</T> : null}
              </View>
            }
            renderItem={({ item: m, index }) => {
              const before = newestFirst[index + 1];
              const after = newestFirst[index - 1];
              const newDay = !before || dayOf(before.createdAt) !== dayOf(m.createdAt);
              const lastInRun = !after || after.mine !== m.mine || new Date(after.createdAt).getTime() - new Date(m.createdAt).getTime() > 5 * 60_000;
              return (
                <View>
                  {newDay ? (
                    <T variant="title" size={20} style={{ marginTop: 18, marginBottom: 9 }}>
                      {dayLabel(m.createdAt)}
                    </T>
                  ) : null}
                  <View style={{ alignItems: m.mine ? "flex-end" : "flex-start", marginBottom: lastInRun ? 11 : 4 }}>
                    <Bubble m={m} first={first} colour={colour} onLongPress={() => actions(m)} onDouble={() => (m.mine || m.deleted ? undefined : void taste(m))} />
                    {lastInRun || m.id === lastSeen ? (
                      <T variant="small" size={13} style={{ marginTop: m.tasted ? 9 : 3 }}>
                        {lastInRun ? clock(m.createdAt) : ""}
                        {m.id === lastSeen ? <T variant="bold" size={13}>{"  Seen"}</T> : null}
                      </T>
                    ) : null}
                  </View>
                </View>
              );
            }}
          />
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 }}>
            <Avatar name={other.name} username={other.username} image={other.image} size={80} />
            <T variant="title" size={28} style={{ textAlign: "center", marginTop: 8 }}>
              Say something to {first}
            </T>
            <T color={c.ink2} style={{ textAlign: "center" }}>
              Ask about a dish, or send one over.
            </T>
          </View>
        )}

        {chat.request ? (
          <View style={{ marginHorizontal: GUTTER, marginBottom: 8, backgroundColor: c.wash, borderRadius: 12, padding: 13 }}>
            <T>
              <T variant="bold">{first} wants to talk.</T> Answer and it moves to your chats. They can&apos;t see that you&apos;ve read it.
            </T>
          </View>
        ) : null}
        <View style={{ borderTopWidth: 1, borderColor: c.line, backgroundColor: c.counter, paddingHorizontal: 10, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8), gap: 8 }}>
          {replyTo ? (
            <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: c.wash, borderRadius: 10, paddingLeft: 12 }}>
              <View style={{ flex: 1, borderLeftWidth: 3, borderColor: c.ink, paddingLeft: 9 }}>
                <T variant="bold" size={14.5}>
                  Replying to {replyTo.mine ? "yourself" : first}
                </T>
                <T variant="small" numberOfLines={1}>
                  {replyTo.body ?? replyTo.recipe?.title ?? replyTo.question?.title ?? replyTo.note?.body ?? "A photo"}
                </T>
              </View>
              <IconButton label="Don't reply" onPress={() => setReplyTo(null)}>
                <X size={18} color={c.ink2} />
              </IconButton>
            </View>
          ) : null}
          {photo ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Image alt="Photo to send" source={photo} contentFit="cover" style={{ width: 80, height: 80, borderRadius: 12 }} />
              <Button size="sm" variant="ghost" label="Remove photo" onPress={() => setPhoto(null)} />
            </View>
          ) : null}
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 7 }}>
            {photosOn ? (
              <IconButton
                label="Add a photo"
                size={48}
                disabled={busy || Boolean(photo)}
                onPress={() =>
                  choosePhoto(async (uri) => {
                    setBusy(true);
                    try {
                      setPhoto(await uploadImage(uri, "message"));
                    } catch (e) {
                      toast.error(errorText(e, "Upload failed. Try a different photo."));
                    } finally {
                      setBusy(false);
                    }
                  })
                }
              >
                <Camera size={25} color={c.ink} />
              </IconButton>
            ) : null}
            <Input value={text} onChangeText={(t) => {
              setText(t);
              lastActive.current = Date.now();
            }} multiline maxLength={2000} placeholder={`Message ${first}`} accessibilityLabel={`Message ${first}`} style={{ flex: 1, maxHeight: 130, backgroundColor: c.wash, borderColor: c.wash }} />
            <IconButton label="Send" size={48} disabled={(!text.trim() && !photo) || sending !== null} onPress={() => void send()} style={{ backgroundColor: c.accent, borderRadius: 13 }}>
              <PaperPlaneRight size={22} color={c.accentInk} weight="fill" />
            </IconButton>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

/** Their words sit on their own cook's colour, yours stay plain. Hold one for what you can do with it; tap twice for Tasted. */
function Bubble({ m, first, colour, onLongPress, onDouble }: { m: ChatMessage; first: string; colour: { bg: string; fg: string }; onLongPress: () => void; onDouble: () => void }) {
  const c = useTheme();
  const lastTap = useRef(0);
  const bg = m.mine ? c.wash2 : colour.bg;
  const fg = m.mine ? c.ink : colour.fg;
  const shared = m.recipe || m.question || m.note;
  const tap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) onDouble();
    lastTap.current = now;
  };
  if (m.deleted)
    return (
      <View style={{ borderRadius: 14, borderWidth: 1.5, borderColor: c.line, paddingHorizontal: 14, paddingVertical: 8 }}>
        <T color={c.ink3}>Deleted message</T>
      </View>
    );
  return (
    <Pressable onLongPress={onLongPress} onPress={tap} accessibilityHint="Hold for options" accessibilityActions={[{ name: "longpress", label: "Options" }]} onAccessibilityAction={onLongPress} style={{ maxWidth: "82%", gap: 4, alignItems: m.mine ? "flex-end" : "flex-start", marginBottom: m.tasted ? 8 : 0 }}>
      {m.recipe ? (
        <View style={{ width: 270, maxWidth: "100%" }}>
          <MiniRecipe dish={m.recipe} />
        </View>
      ) : null}
      {m.question ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(`/question/${m.question!.id}`)} style={{ width: 270, maxWidth: "100%", borderRadius: 14, borderWidth: 1.5, borderColor: c.wash2, padding: 13, gap: 6 }}>
          <T variant="title" size={19}>
            {m.question.title}
          </T>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            {m.question.solved ? <CheckCircle size={16} color={c.basil} weight="fill" /> : null}
            <T variant="small">{m.question.solved ? "Sorted" : m.question.answerCount ? `${m.question.answerCount} ${m.question.answerCount === 1 ? "answer" : "answers"}` : "No answers yet"}</T>
          </View>
        </Pressable>
      ) : null}
      {m.note ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(recipePath(m.note!.recipeSlug))} style={{ width: 270, maxWidth: "100%", borderRadius: 12, borderLeftWidth: 6, borderColor: dishColour(m.note.recipeTitle, m.note.recipeSlug).bg, backgroundColor: c.wash, padding: 13, gap: 6 }}>
          <T numberOfLines={4}>{m.note.body || "Made it."}</T>
          <T variant="small">
            <T variant="bold" size={14.5}>{m.note.by.split(" ")[0]}</T> on {m.note.recipeTitle}
          </T>
        </Pressable>
      ) : null}
      {m.photoUrl ? <Image alt="Photo" source={m.photoUrl} cachePolicy="memory-disk" contentFit="cover" style={{ width: 236, height: 236, borderRadius: 14, backgroundColor: c.wash }} /> : null}
      {m.body || (!shared && !m.photoUrl) ? (
        <View style={{ borderRadius: 14, backgroundColor: bg, paddingHorizontal: 14, paddingVertical: 9 }}>
          {m.replyTo ? (
            <View style={{ borderLeftWidth: 3, borderColor: fg, paddingLeft: 9, marginBottom: 6 }}>
              <T variant="bold" size={14} color={fg}>
                {m.replyTo.mine ? "You" : first}
              </T>
              <T size={14} color={fg} numberOfLines={2}>
                {m.replyTo.text}
              </T>
            </View>
          ) : null}
          <T color={fg}>{m.body ?? "Whatever was shared here is gone now."}</T>
        </View>
      ) : null}
      {m.tasted ? (
        <View accessibilityLabel="Tasted" style={{ position: "absolute", bottom: -11, [m.mine ? "left" : "right"]: -9, width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: c.haldi, borderWidth: 2, borderColor: c.counter }}>
          <SpoonIcon size={16} color={c.haldiInk} filled />
        </View>
      ) : null}
    </Pressable>
  );
}
