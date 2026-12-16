import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { Link, Stack, router, useLocalSearchParams } from "expo-router";
import { CookingPot, Minus, Plus, ShareNetwork } from "phosphor-react-native";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, View } from "react-native";

import type { Comment, RecipeDetail } from "@/shared/types";
import { formatMinutes, formatQuantity, timeAgo } from "@/shared/format";
import { Avatar } from "@/components/avatar";
import { RecipeCover } from "@/components/cover";
import { Reactions } from "@/components/recipe-card";
import { RULE, Ruled, Tape, TastedStamp } from "@/components/paper";
import { Button, Empty, Input, Loading, T } from "@/components/ui";
import { api, RequestError } from "@/lib/api";
import { useSession } from "@/lib/auth";
import { API_URL } from "@/lib/config";
import { fonts, useTheme } from "@/lib/theme";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <T variant="muted" style={{ fontSize: 12 }}>
        {label}
      </T>
      <T variant="label">{value}</T>
    </View>
  );
}

export default function RecipeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const c = useTheme();
  const qc = useQueryClient();
  const { data: session } = useSession();
  const [servings, setServings] = useState<number | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [comment, setComment] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const recipe = useQuery({ queryKey: ["recipe", slug], queryFn: () => api<RecipeDetail>(`/recipes/by-slug/${slug}`) });
  const comments = useQuery({
    queryKey: ["comments", recipe.data?.id],
    queryFn: () => api<{ items: Comment[] }>(`/recipes/${recipe.data!.id}/comments`),
    enabled: recipe.data?.status === "published",
  });

  const post = useMutation({
    mutationFn: () => api(`/recipes/${recipe.data!.id}/comments`, { method: "POST", json: { body: comment, parentId: replyTo?.id ?? null } }),
    onSuccess: () => {
      setComment("");
      setReplyTo(null);
      qc.invalidateQueries({ queryKey: ["comments", recipe.data?.id] });
    },
    onError: (e) => Alert.alert("Couldn't post", e instanceof RequestError ? e.message : "Try again."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/comments/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", recipe.data?.id] }),
  });

  if (recipe.isPending) return <Loading />;
  if (!recipe.data) return <Empty title="Recipe not found" body="It may have been deleted." />;
  const r = recipe.data;
  const base = r.servings;
  const current = servings ?? base;
  const factor = current / base;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={() => Share.share({ message: `${r.title} on CrunchLy ${API_URL}/r/${r.slug}` })}
              accessibilityLabel="Share"
              hitSlop={10}
            >
              <ShareNetwork size={24} color={c.ink} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64, gap: 20 }}>
        <View style={{ backgroundColor: c.cardStock, borderRadius: 6, borderWidth: 1, borderColor: c.line, padding: 8, transform: [{ rotate: "-1deg" }], marginTop: 10 }}>
          {r.cuisine ? <Tape label={r.cuisine} style={{ top: -12, left: 22 }} /> : null}
          <RecipeCover slug={r.slug} title={r.title} coverUrl={r.coverUrl} style={{ aspectRatio: r.coverUrl ? 4 / 5 : 3 / 2, borderRadius: 3 }} />
          {r.likedByMe ? <TastedStamp width={120} style={{ right: 10, bottom: 14 }} /> : null}
        </View>
        {r.status === "published" ? <Reactions recipe={r} size={26} /> : <T variant="small">Draft. Only you can see it.</T>}

        <T variant="display">{r.title}</T>
        <Link href={`/user/${r.author.username}`} asChild>
          <Pressable style={{ flexDirection: "row", alignItems: "center", gap: 10 }} accessibilityRole="link">
            <Avatar name={r.author.name} username={r.author.username} image={r.author.image} size={40} />
            <View>
              <T variant="label">{r.author.name}</T>
              <T variant="muted">@{r.author.username}</T>
            </View>
          </Pressable>
        </Link>
        {r.summary ? (
          <View style={{ backgroundColor: c.saffron + "26", borderRadius: 4, padding: 16, paddingTop: 18, transform: [{ rotate: "-0.6deg" }] }}>
            <View style={{ position: "absolute", top: -9, left: 20, width: 60, height: 18, backgroundColor: c.tape, transform: [{ rotate: "-4deg" }] }} />
            <T style={{ fontFamily: fonts.hand, fontSize: 19, lineHeight: 26 }}>{r.summary}</T>
            <T style={{ fontFamily: fonts.hand, fontSize: 17, color: c.ink2, textAlign: "right", marginTop: 4 }}>{r.author.name.split(" ")[0]}</T>
          </View>
        ) : null}

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 24, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line, paddingVertical: 14 }}>
          {r.prepMinutes ? <Fact label="Prep" value={formatMinutes(r.prepMinutes)!} /> : null}
          {r.cookMinutes ? <Fact label="Cook" value={formatMinutes(r.cookMinutes)!} /> : null}
          <Fact label="Serves" value={String(r.servings)} />
          <Fact label="Effort" value={r.difficulty[0].toUpperCase() + r.difficulty.slice(1)} />
        </View>

        {r.steps.length ? (
          <Button
            label="Start cooking"
            size="lg"
            icon={<CookingPot size={20} color={c.basilInk} weight="fill" />}
            onPress={() => router.push(`/recipe/${r.slug}/cook`)}
          />
        ) : null}

        <View style={{ gap: 12, marginTop: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <T variant="title">Ingredients</T>
            <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: c.wash, borderRadius: 999, padding: 4 }}>
              <Pressable onPress={() => setServings(Math.max(1, current - 1))} style={{ padding: 8 }} accessibilityLabel="Fewer servings">
                <Minus size={16} color={c.ink} weight="bold" />
              </Pressable>
              <T variant="label" style={{ minWidth: 86, textAlign: "center", fontSize: 14 }}>
                {current} {current === 1 ? "serving" : "servings"}
              </T>
              <Pressable onPress={() => setServings(Math.min(99, current + 1))} style={{ padding: 8 }} accessibilityLabel="More servings">
                <Plus size={16} color={c.ink} weight="bold" />
              </Pressable>
            </View>
          </View>
          <Ruled style={{ borderRadius: 6, borderWidth: 1, borderColor: c.line, paddingVertical: 4 }}>
            {r.ingredients.map((i) => {
              const done = checked.has(i.id);
              return (
                <Pressable
                  key={i.id}
                  onPress={() =>
                    setChecked((s) => {
                      const n = new Set(s);
                      if (n.has(i.id)) n.delete(i.id);
                      else n.add(i.id);
                      return n;
                    })
                  }
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  style={{ flexDirection: "row", gap: 10, paddingRight: 10, opacity: done ? 0.5 : 1 }}
                >
                  <View style={{ width: 16, height: 16, borderRadius: 4, borderWidth: 1.5, borderColor: done ? c.basil : c.ink3, backgroundColor: done ? c.basil : "transparent", marginTop: 5 }} />
                  <T style={{ flex: 1, lineHeight: RULE, textDecorationLine: done ? "line-through" : "none", textDecorationColor: c.stamp }}>
                    {i.quantity != null || i.unit ? (
                      <T style={{ fontFamily: fonts.semibold }}>
                        {i.quantity != null ? formatQuantity(i.quantity * factor) : ""}
                        {i.unit ? ` ${i.unit}` : ""}{" "}
                      </T>
                    ) : null}
                    {i.name}
                    {i.note ? <T style={{ color: c.ink3 }}>, {i.note}</T> : null}
                  </T>
                </Pressable>
              );
            })}
          </Ruled>
        </View>

        <View style={{ gap: 20, marginTop: 8 }}>
          <T variant="title">Method</T>
          {r.steps.map((s, idx) => (
            <View key={s.id} style={{ flexDirection: "row", gap: 12 }}>
              <T style={{ fontFamily: fonts.display, fontSize: 26, lineHeight: 28, color: c.basil, width: 32 }}>{idx + 1}</T>
              <View style={{ flex: 1, gap: 8 }}>
                <T style={{ fontSize: 17, lineHeight: 26 }}>{s.body}</T>
                {s.timerMinutes ? <T variant="small">Timer: {formatMinutes(s.timerMinutes)}</T> : null}
                {s.imageUrl ? <Image alt={`Step ${idx + 1}`} source={s.imageUrl} style={{ aspectRatio: 3 / 2, borderRadius: 16 }} contentFit="cover" /> : null}
              </View>
            </View>
          ))}
        </View>

        {r.status === "published" ? (
          <View style={{ gap: 16, marginTop: 16, borderTopWidth: 1, borderColor: c.line, paddingTop: 24 }}>
            <T variant="title">Notes from cooks</T>
            {session?.user ? (
              <View style={{ gap: 8 }}>
                {replyTo ? (
                  <Pressable onPress={() => setReplyTo(null)}>
                    <T variant="small">Replying to {replyTo.author.name}. Tap to cancel.</T>
                  </Pressable>
                ) : null}
                <Input value={comment} onChangeText={setComment} placeholder="Made it? Leave the cook a note." multiline maxLength={1000} style={{ minHeight: 80, textAlignVertical: "top" }} />
                <Button label={replyTo ? "Reply" : "Pin note"} onPress={() => post.mutate()} pending={post.isPending} disabled={!comment.trim()} style={{ alignSelf: "flex-end" }} />
              </View>
            ) : (
              <Button label="Log in to leave a note" variant="secondary" onPress={() => router.push("/login")} style={{ alignSelf: "flex-start" }} />
            )}
            {comments.data?.items.length ? (
              comments.data.items.map((cm) => (
                <View key={cm.id} style={{ gap: 12 }}>
                  <CommentRow comment={cm} onReply={session?.user ? () => setReplyTo(cm) : undefined} onDelete={() => remove.mutate(cm.id)} />
                  {cm.replies.map((rp) => (
                    <View key={rp.id} style={{ marginLeft: 20, paddingLeft: 14, borderLeftWidth: 2, borderColor: c.line }}>
                      <CommentRow comment={rp} onDelete={() => remove.mutate(rp.id)} />
                    </View>
                  ))}
                </View>
              ))
            ) : (
              <T style={{ fontFamily: fonts.hand, fontSize: 17, color: c.ink3 }}>No notes yet. Be the first to say how it went.</T>
            )}
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function CommentRow({ comment, onReply, onDelete }: { comment: Comment; onReply?: () => void; onDelete: () => void }) {
  const c = useTheme();
  if (comment.deleted) return <T variant="muted" style={{ fontStyle: "italic" }}>This note was taken down.</T>;
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      <Avatar name={comment.author.name} username={comment.author.username} image={comment.author.image} size={32} />
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="small">
          <T style={{ fontFamily: fonts.semibold, color: c.ink }}>{comment.author.name}</T>  {timeAgo(comment.createdAt)}
          {comment.made ? <T style={{ fontFamily: fonts.semibold, color: c.stamp }}>  Made it</T> : null}
        </T>
        {comment.body ? <T style={{ fontFamily: fonts.hand, fontSize: 18, lineHeight: 24 }}>{comment.body}</T> : null}
        {comment.photoUrl ? <Image alt={`${comment.author.name}'s version`} source={comment.photoUrl} style={{ aspectRatio: 4 / 3, borderRadius: 2, marginTop: 6 }} contentFit="cover" /> : null}
        <View style={{ flexDirection: "row", gap: 16, marginTop: 2 }}>
          {onReply ? (
            <Pressable onPress={onReply} hitSlop={8}>
              <T variant="muted" style={{ fontFamily: fonts.semibold }}>Reply</T>
            </Pressable>
          ) : null}
          {comment.canDelete ? (
            <Pressable
              hitSlop={8}
              onPress={() =>
                Alert.alert("Take down this note?", undefined, [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: onDelete },
                ])
              }
            >
              <T variant="muted" style={{ fontFamily: fonts.semibold }}>Delete</T>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
