import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { CheckCircle, DotsThree, ForkKnife, HandsClapping } from "phosphor-react-native";
import { useState } from "react";
import { Alert, Pressable, RefreshControl, Share, View } from "react-native";

import { whenInWords } from "@/shared/format";
import type { Answer, QuestionDetail } from "@/shared/types";
import { Avatar } from "@/components/avatar";
import { recipePath } from "@/components/packet";
import { PhotoField } from "@/components/photo";
import { StuckButton } from "@/components/question-card";
import { Button, Empty, Failed, FormScreen, IconButton, Input, Skeleton, T } from "@/components/ui";
import { api, errorText } from "@/lib/api";
import { API_URL } from "@/lib/config";
import { useAppInfo, usePull, useSignedIn, useViewer } from "@/lib/hooks";
import { openSheet } from "@/lib/sheets";
import { GUTTER, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";

export default function QuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { viewer } = useViewer();
  const q = useQuery({ queryKey: ["question", id, viewer?.id ?? null], queryFn: () => api<QuestionDetail>(`/help/${id}`) });
  if (q.data) return <Question q={q.data} />;
  return <View style={{ padding: GUTTER }}>{q.isPending ? <Skeleton style={{ height: 260 }} /> : (q.error as { status?: number }).status === 404 ? <Empty title="That question's gone">Whoever asked may have taken it down.</Empty> : <Failed error={q.error} onRetry={() => q.refetch()} />}</View>;
}

function Question({ q }: { q: QuestionDetail }) {
  const c = useTheme();
  const qc = useQueryClient();
  const signedIn = useSignedIn();
  const { viewer } = useViewer();
  const photosOn = useAppInfo()?.photosOn;
  const pull = usePull("question");
  const [body, setBody] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const asker = q.author.name.split(" ")[0];
  const key = ["question", q.id, viewer?.id ?? null];
  const reload = () => Promise.all([qc.invalidateQueries({ queryKey: ["question"] }), qc.invalidateQueries({ queryKey: ["help"] })]);
  const setAnswers = (f: (a: Answer[]) => Answer[]) => qc.setQueryData<QuestionDetail>(key, (d) => d && { ...d, answers: f(d.answers) });

  async function post() {
    setPending(true);
    try {
      await api(`/help/${q.id}/answers`, { method: "POST", json: { body, photoUrl } });
      setBody("");
      setPhotoUrl(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast(q.isMine ? "Added" : `Thanks. ${asker} will hear about it.`);
      await reload();
    } catch (e) {
      toast.error(errorText(e, "Couldn't post that."));
    } finally {
      setPending(false);
    }
  }

  const helped = (a: Answer) =>
    signedIn(async () => {
      const on = !a.helpedByMe;
      Haptics.selectionAsync();
      setAnswers((xs) => xs.map((x) => (x.id === a.id ? { ...x, helpedByMe: on, helpfulCount: x.helpfulCount + (on ? 1 : -1) } : x)));
      try {
        await api(`/answers/${a.id}/helpful`, { method: on ? "PUT" : "DELETE" });
      } catch (e) {
        setAnswers((xs) => xs.map((x) => (x.id === a.id ? a : x)));
        toast.error(errorText(e));
      }
    });

  async function solve(a: Answer) {
    const answerId = a.isSolution ? null : a.id;
    try {
      await api(`/help/${q.id}/solved`, { method: "PUT", json: { answerId } });
      if (answerId) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        toast("Marked as what worked. Thanks for closing the loop.");
      }
      await reload();
    } catch (e) {
      toast.error(errorText(e, "Couldn't update that."));
    }
  }

  const take = (title: string, path: string, after: () => void) =>
    Alert.alert(title, "This can't be undone.", [
      { text: "Keep it", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => api(path, { method: "DELETE" }).then(after).catch((e) => toast.error(errorText(e, "Couldn't delete that."))) },
    ]);

  const link = `${q.title} ${API_URL}/help/${q.id}`;
  const menu = () =>
    openSheet({
      kind: "menu",
      items: [
        { label: "Send or share", onPress: () => (viewer ? openSheet({ kind: "send", what: { questionId: q.id }, title: "this question", link }) : void Share.share({ message: link })) },
        q.isMine
          ? {
              label: "Delete question",
              danger: true,
              onPress: () =>
                take("Delete your question?", `/help/${q.id}`, () => {
                  router.back();
                  qc.removeQueries({ queryKey: ["question", q.id] });
                  qc.invalidateQueries({ queryKey: ["help"] });
                }),
            }
          : { label: "Report", danger: true, onPress: () => signedIn(() => openSheet({ kind: "report", targetType: "question", targetId: q.id })) },
      ],
    });

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton label="More options" onPress={menu}>
              <DotsThree size={28} color={c.ink} weight="bold" />
            </IconButton>
          ),
        }}
      />
      <FormScreen refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={c.ink2} />}>
        <View style={{ gap: 13 }}>
          {q.solved ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <CheckCircle size={21} color={c.basil} weight="fill" />
              <T variant="bold" color={c.basil}>
                Sorted
              </T>
            </View>
          ) : null}
          <T variant="display" size={38} accessibilityRole="header">
            {q.title}
          </T>
          {q.body ? <T size={17.5}>{q.body}</T> : null}
          {q.photoUrl ? <Image alt="" source={q.photoUrl} cachePolicy="memory-disk" contentFit="cover" style={{ aspectRatio: 4 / 3, borderRadius: 14, backgroundColor: c.wash }} /> : null}
          {q.recipe ? (
            <Pressable accessibilityRole="link" onPress={() => router.push(recipePath(q.recipe!.slug))} style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, borderRadius: 12, backgroundColor: c.wash, paddingHorizontal: 13 }}>
              <ForkKnife size={18} color={c.ink} />
              <T style={{ flex: 1 }} numberOfLines={1}>
                About <T variant="bold">{q.recipe.title}</T>
              </T>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="link" onPress={() => router.push(`/user/${q.author.username}`)} style={{ flexDirection: "row", alignItems: "center", gap: 9, minHeight: 44 }}>
            <Avatar name={q.author.name} username={q.author.username} image={q.author.image} size={30} />
            <T variant="small" style={{ flex: 1 }}>
              Asked by <T variant="label" size={14.5}>{q.author.name}</T>, {whenInWords(q.createdAt)}
            </T>
          </Pressable>
          <View style={{ alignSelf: "flex-start", backgroundColor: c.wash, borderRadius: 14, padding: 3 }}>
            <StuckButton q={q} />
          </View>
        </View>

        <T variant="title">{q.answers.length === 0 ? "No answers yet" : q.answers.length === 1 ? "1 answer" : `${q.answers.length} answers`}</T>
        {q.answers.map((a) => (
          <View key={a.id} style={a.isSolution ? { backgroundColor: c.wash, borderRadius: 18, borderWidth: 2, borderColor: c.basil, padding: 16, gap: 9 } : { borderTopWidth: 1, borderColor: c.line, paddingTop: 16, gap: 9 }}>
            {a.isSolution ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <CheckCircle size={21} color={c.basil} weight="fill" />
                <T variant="bold" color={c.basil}>
                  This worked for {asker}
                </T>
              </View>
            ) : null}
            <T size={17.5}>{a.body}</T>
            {a.photoUrl ? <Image alt="" source={a.photoUrl} cachePolicy="memory-disk" contentFit="cover" style={{ aspectRatio: 4 / 3, borderRadius: 12, backgroundColor: c.wash }} /> : null}
            <Pressable accessibilityRole="link" onPress={() => router.push(`/user/${a.author.username}`)} style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 36 }}>
              <Avatar name={a.author.name} username={a.author.username} image={a.author.image} size={26} />
              <T variant="small">
                <T variant="label" size={14.5}>{a.author.name}</T>, {whenInWords(a.createdAt)}
              </T>
            </Pressable>
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              {a.author.id !== viewer?.id ? (
                <Button size="sm" variant={a.helpedByMe ? "primary" : "wash"} colors={a.helpedByMe ? { bg: c.haldi, fg: c.haldiInk } : undefined} accessibilityState={{ selected: a.helpedByMe }} label={`This helped${a.helpfulCount ? ` ${a.helpfulCount}` : ""}`} icon={(f) => <HandsClapping size={18} color={f} weight={a.helpedByMe ? "fill" : "regular"} />} onPress={() => helped(a)} />
              ) : a.helpfulCount ? (
                <T variant="small">Helped {a.helpfulCount}</T>
              ) : null}
              {q.isMine ? <Button size="sm" variant="outline" label={a.isSolution ? "Worked" : "This worked"} icon={() => <CheckCircle size={18} color={c.basil} weight={a.isSolution ? "fill" : "regular"} />} onPress={() => solve(a)} /> : null}
              <View style={{ flex: 1 }} />
              <IconButton label="More" onPress={() => openSheet({ kind: "menu", items: [a.canDelete ? { label: "Delete", danger: true, onPress: () => take("Delete this answer?", `/answers/${a.id}`, () => void reload()) } : { label: "Report", danger: true, onPress: () => signedIn(() => openSheet({ kind: "report", targetType: "answer", targetId: a.id })) }] })}>
                <DotsThree size={24} color={c.ink2} weight="bold" />
              </IconButton>
            </View>
          </View>
        ))}

        <View style={{ backgroundColor: c.wash, borderRadius: 18, padding: 16, gap: 10 }}>
          <T variant="title" size={22}>
            {q.isMine ? "Add more detail or an update" : "Know the answer?"}
          </T>
          {viewer ? (
            <>
              <T variant="small">Say what worked for you. Two lines is plenty.</T>
              <Input value={body} onChangeText={setBody} multiline maxLength={2000} placeholder="Try this…" accessibilityLabel="Your answer" style={{ minHeight: 100 }} />
              {photosOn ? <PhotoField value={photoUrl} onChange={setPhotoUrl} kind="step" label="Add a photo" style={{ width: 140, height: 104, backgroundColor: c.counter }} /> : null}
              <Button label="Post answer" onPress={post} pending={pending} disabled={body.trim().length < 2} />
            </>
          ) : (
            <Button label="Join and answer" onPress={() => router.push("/signup")} />
          )}
        </View>
      </FormScreen>
    </>
  );
}
