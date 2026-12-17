import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import { CookingPot } from "phosphor-react-native";
import { useState } from "react";
import { Alert, Pressable, View } from "react-native";

import { timeAgo } from "@/shared/format";
import type { Comment, RecipeDetail, UserSummary } from "@/shared/types";
import { api, errorText } from "@/lib/api";
import { useAppInfo, useSignedIn, useViewer } from "@/lib/hooks";
import { openSheet } from "@/lib/sheets";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { Avatar } from "./avatar";
import { MadeItTag } from "./packet";
import { PhotoField } from "./photo";
import { Sheet } from "./sheet";
import { Button, Chip, Input, RowsSkeleton, T } from "./ui";

export type Writing = { made: boolean; replyTo?: Comment } | null;

/** The recipe's one conversation: who has made it, a way to leave a note, and every note with its replies. */
export function Notes({ recipe, madeBy, writing, setWriting }: { recipe: RecipeDetail; madeBy?: { cooks: UserSummary[]; total: number }; writing: Writing; setWriting: (w: Writing) => void }) {
  const c = useTheme();
  const signedIn = useSignedIn();
  const qc = useQueryClient();
  const author = recipe.author.name.split(" ")[0];
  const notes = useQuery({ queryKey: ["notes", recipe.id], queryFn: () => api<{ items: Comment[] }>(`/recipes/${recipe.id}/comments`) });
  const items = notes.data?.items ?? [];
  const total = items.reduce((n, x) => n + (x.deleted ? 0 : 1) + x.replies.filter((r) => !r.deleted).length, 0);
  const reload = () => Promise.all(["notes", "around", "recipe", "shelf", "home", "box"].map((k) => qc.invalidateQueries({ queryKey: [k] })));

  return (
    <View style={{ gap: 18 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexShrink: 1 }}>
          {madeBy?.cooks.length ? (
            <View style={{ flexDirection: "row" }}>
              {madeBy.cooks.slice(0, 5).map((u, i) => (
                <View key={u.id} style={{ marginLeft: i ? -9 : 0 }}>
                  <Avatar name={u.name} username={u.username} image={u.image} size={36} ring={c.counter} />
                </View>
              ))}
            </View>
          ) : null}
          <T variant="small" size={16} style={{ flexShrink: 1 }}>
            {!madeBy?.total ? `Nobody's made this yet. Be the first to tell ${author} how it went.` : madeBy.total === 1 ? "1 cook has made this." : `${madeBy.total} cooks have made this.`}
          </T>
        </View>
        <Button label="I made this" icon={(fg) => <CookingPot size={19} color={fg} weight="fill" />} onPress={() => signedIn(() => setWriting({ made: true }))} />
      </View>

      <T variant="title">{total ? `${total} ${total === 1 ? "note" : "notes"} from cooks` : "Notes from cooks"}</T>
      <Pressable accessibilityRole="button" onPress={() => signedIn(() => setWriting({ made: false }))} style={{ minHeight: 50, justifyContent: "center", borderRadius: 12, backgroundColor: c.wash, paddingHorizontal: 15, paddingVertical: 10 }}>
        <T color={c.ink2}>Changed something? Got a tip? Leave the cook a note.</T>
      </Pressable>

      {notes.isPending ? <RowsSkeleton n={2} /> : null}
      {items.map((n) => (
        <View key={n.id} style={{ gap: 15 }}>
          <Note note={n} reload={reload} onReply={() => signedIn(() => setWriting({ made: false, replyTo: n }))} />
          {n.replies.map((r) => (
            <View key={r.id} style={{ marginLeft: 17, paddingLeft: 17, borderLeftWidth: 2, borderColor: c.line }}>
              <Note note={r} reload={reload} small />
            </View>
          ))}
        </View>
      ))}
      {notes.data && !items.length ? <T variant="small" size={16}>No notes yet. Be the first to say how it went.</T> : null}

      {writing ? <Writer key={`${writing.made}${writing.replyTo?.id}`} recipe={recipe} start={writing} onClose={() => setWriting(null)} onPosted={reload} /> : null}
    </View>
  );
}

function Writer({ recipe, start, onClose, onPosted }: { recipe: RecipeDetail; start: NonNullable<Writing>; onClose: () => void; onPosted: () => Promise<unknown> }) {
  const c = useTheme();
  const photosOn = useAppInfo()?.photosOn;
  const [made, setMade] = useState(start.made);
  const [body, setBody] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const photo = made ? photoUrl : null;
  const author = recipe.author.name.split(" ")[0];

  async function post() {
    setPending(true);
    try {
      await api(`/recipes/${recipe.id}/comments`, { method: "POST", json: { body, parentId: start.replyTo?.id ?? null, made, photoUrl: photo } });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
      if (made) toast(`Nice. ${author} will get a nudge about it.`);
      await onPosted();
    } catch (e) {
      toast.error(errorText(e, "Couldn't post that."));
      setPending(false);
    }
  }

  return (
    <Sheet title={start.replyTo ? `Reply to ${start.replyTo.author.name.split(" ")[0]}` : made ? "How did it go?" : `A note for ${author}`} onClose={onClose}>
      <Input value={body} onChangeText={setBody} multiline autoFocus maxLength={1000} accessibilityLabel="Your note" placeholder={made ? "Halved it, used tofu, added more chilli…" : "Changed something? Got a tip?"} style={{ minHeight: 110 }} />
      {made && photosOn ? <PhotoField value={photoUrl} onChange={setPhotoUrl} kind="step" label="Add your photo" style={{ width: 150, height: 112, marginTop: 10 }} /> : null}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 14 }}>
        {start.replyTo ? <View /> : <Chip label="I made this" on={made} icon={(fg) => <CookingPot size={18} color={fg} weight={made ? "fill" : "regular"} />} onPress={() => setMade((m) => !m)} />}
        <Button label={start.replyTo ? "Reply" : "Post note"} onPress={post} pending={pending} disabled={!body.trim() && !photo} />
      </View>
      {made && !body.trim() && !photo ? (
        <T variant="small" color={c.ink2} style={{ marginTop: 8 }}>
          A few words is enough.
        </T>
      ) : null}
    </Sheet>
  );
}

function Note({ note, reload, onReply, small }: { note: Comment; reload: () => Promise<unknown>; onReply?: () => void; small?: boolean }) {
  const c = useTheme();
  const { viewer } = useViewer();
  if (note.deleted) return <T variant="small">This note was taken down.</T>;
  const mine = note.author.id === viewer?.id;

  const remove = () =>
    Alert.alert("Take down this note?", note.made && mine ? "It also comes off your cooked list." : undefined, [
      { text: "Keep it", style: "cancel" },
      {
        text: "Take down",
        style: "destructive",
        onPress: () =>
          api(`/comments/${note.id}`, { method: "DELETE" })
            .then(reload)
            .catch((e) => toast.error(errorText(e, "Couldn't take down the note."))),
      },
    ]);
  const link = (label: string, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="button" onPress={onPress} hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}>
      <T variant="label" size={14.5} color={c.ink2}>
        {label}
      </T>
    </Pressable>
  );

  return (
    <View style={{ flexDirection: "row", gap: 11 }}>
      <Pressable onPress={() => router.push(`/user/${note.author.username}`)} accessibilityRole="link" accessibilityLabel={note.author.name}>
        <Avatar name={note.author.name} username={note.author.username} image={note.author.image} size={small ? 30 : 38} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 7 }}>
          <T variant="bold" size={15.5}>
            {note.author.name}
          </T>
          <T variant="small">{timeAgo(note.createdAt)}</T>
          {note.made ? <MadeItTag /> : null}
        </View>
        {note.body ? <T style={{ marginTop: 2 }}>{note.body}</T> : null}
        {note.photoUrl ? <Image alt={`${note.author.name}'s version`} source={note.photoUrl} cachePolicy="memory-disk" contentFit="cover" style={{ aspectRatio: 4 / 3, borderRadius: 12, marginTop: 8, backgroundColor: c.wash }} /> : null}
        <View style={{ flexDirection: "row", gap: 20, marginTop: 7 }}>
          {onReply ? link("Reply", onReply) : null}
          {viewer ? link("Send to...", () => openSheet({ kind: "send", what: { commentId: note.id }, title: `${note.author.name.split(" ")[0]}'s note` })) : null}
          {note.canDelete ? link("Delete", remove) : viewer ? link("Report", () => openSheet({ kind: "report", targetType: "comment", targetId: note.id })) : null}
        </View>
      </View>
    </View>
  );
}
