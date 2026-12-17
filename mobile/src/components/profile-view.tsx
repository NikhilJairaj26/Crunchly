import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { BookmarkSimple, CheckCircle, DotsThree, GearSix, LinkSimple, MapPin } from "phosphor-react-native";
import { useState } from "react";
import { Alert, Linking, Pressable, RefreshControl, ScrollView, Share, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { coverFor } from "@/shared/covers";
import { compactCount, whenInWords } from "@/shared/format";
import { gearLabel } from "@/shared/kitchen";
import type { CookLog, GivenAnswer, Profile, QuestionSummary } from "@/shared/types";
import { api, errorText } from "@/lib/api";
import { API_URL } from "@/lib/config";
import { usePull, useSignedIn, useViewer } from "@/lib/hooks";
import { openSheet } from "@/lib/sheets";
import { GUTTER, useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { Avatar } from "./avatar";
import { CookRow, WeekPlates } from "./cook-wall";
import { PacketGrid } from "./lists";
import { QuestionCard } from "./question-card";
import { Button, Empty, Failed, IconButton, RowsSkeleton, Skeleton, T, Tabs } from "./ui";
import { FollowButton } from "./user-row";

type Tab = "recipes" | "cooked" | "help";
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

export function ProfileView({ username }: { username: string }) {
  const { viewer } = useViewer();
  const insets = useSafeAreaInsets();
  const c = useTheme();
  const [tab, setTab] = useState<Tab>("recipes");
  const q = useQuery({ queryKey: ["profile", username, viewer?.id ?? null], queryFn: () => api<Profile>(`/users/${username}`) });
  const pull = usePull("profile", "profile-recipes", "profile-cooked", "profile-help");
  if (q.isPending)
    return (
      <View style={{ padding: GUTTER, gap: 16 }}>
        <Skeleton style={{ height: 260 }} />
        <Skeleton style={{ height: 60 }} />
      </View>
    );
  if (q.isError)
    return (
      <View style={{ padding: GUTTER }}>
        {(q.error as { status?: number }).status === 404 ? <Empty title="Nobody here">They may have changed their username.</Empty> : <Failed error={q.error} onRetry={() => q.refetch()} />}
      </View>
    );
  const p = q.data;
  const header = <Header p={p} tab={tab} setTab={setTab} />;
  const first = p.name.split(" ")[0];

  if (tab === "recipes" && !p.isBlocked)
    return (
      <PacketGrid
        queryKey={["profile-recipes", p.username, viewer?.id ?? null]}
        path={`/users/${p.username}/recipes?limit=18`}
        header={header}
        {...pull}
        empty={
          p.isMe ? (
            <Empty title="Your first recipe goes here" action={{ label: "Write a recipe", onPress: () => router.push("/new") }}>
              Start with the thing people always ask you to make.
            </Empty>
          ) : (
            <Empty title="No recipes yet">{`${first} is still tasting.`}</Empty>
          )
        }
      />
    );
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 32 }} refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={c.ink2} />}>
      {header}
      {p.isBlocked ? <Empty title={`You blocked ${p.name}`}>Unblock them from the menu to see their recipes.</Empty> : tab === "cooked" ? <Cooked p={p} first={first} /> : <HelpTab p={p} first={first} />}
    </ScrollView>
  );
}

function Header({ p, tab, setTab }: { p: Profile; tab: Tab; setTab: (t: Tab) => void }) {
  const c = useTheme();
  const qc = useQueryClient();
  const signedIn = useSignedIn();
  const { bg, fg } = coverFor(p.username);
  const stats: [number, string, Tab][] = [
    [p.recipeCount, p.recipeCount === 1 ? "recipe" : "recipes", "recipes"],
    [p.madeCount, "cooked", "cooked"],
    [p.helpedCount, "helped", "help"],
  ];

  const block = () =>
    Alert.alert(
      p.isBlocked ? `Unblock ${p.name}?` : `Block ${p.name}?`,
      p.isBlocked ? "They'll be able to see your recipes and follow you again." : "They won't see your recipes or be able to follow you, and you won't see theirs. They aren't told.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: p.isBlocked ? "Unblock" : "Block",
          style: p.isBlocked ? "default" : "destructive",
          onPress: () =>
            api(`/users/${p.username}/block`, { method: p.isBlocked ? "DELETE" : "PUT" })
              .then(() => qc.invalidateQueries())
              .catch((e) => toast.error(errorText(e))),
        },
      ],
    );
  const menu = () =>
    openSheet({
      kind: "menu",
      title: `@${p.username}`,
      items: [
        { label: "Share profile", onPress: () => void Share.share({ message: `${p.name} on CrunchLy ${API_URL}/u/${p.username}` }) },
        ...(p.isMe
          ? []
          : [
              { label: p.isBlocked ? "Unblock" : "Block", danger: !p.isBlocked, onPress: () => signedIn(block) },
              { label: "Report profile", danger: true, onPress: () => signedIn(() => openSheet({ kind: "report" as const, targetType: "user" as const, targetId: p.id })) },
            ]),
      ],
    });

  return (
    <View style={{ gap: 20, paddingBottom: 18 }}>
      <View style={{ backgroundColor: bg, borderRadius: 20, padding: 18, gap: 18 }}>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <T variant="display" color={fg} size={p.name.length > 16 ? 37 : 46} accessibilityRole="header">
              {p.name}
            </T>
            <T variant="label" color={fg} style={{ marginTop: 6 }}>
              @{p.username}
            </T>
          </View>
          <Avatar name={p.name} username={p.username} image={p.image} size={76} ring={fg} />
        </View>
        {p.location || p.website ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4 }}>
            {p.location ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <MapPin size={17} color={fg} weight="fill" />
                <T variant="label" color={fg}>
                  {p.location}
                </T>
              </View>
            ) : null}
            {p.website ? (
              <Pressable accessibilityRole="link" hitSlop={10} onPress={() => Linking.openURL(p.website!)} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <LinkSimple size={17} color={fg} />
                <T variant="label" color={fg} style={{ textDecorationLine: "underline" }}>
                  {host(p.website)}
                </T>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {p.bio ? (
          <T color={fg} variant="label" size={18.5}>
            {p.bio}
          </T>
        ) : p.isMe ? (
          <T color={fg} variant="label" size={18.5} onPress={() => router.push("/edit-profile")} style={{ textDecorationLine: "underline" }}>
            Say what you cook and where
          </T>
        ) : null}
        <View style={{ flexDirection: "row", gap: 28 }}>
          {stats.map(([n, label, to]) => (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={`${n} ${label}`} onPress={() => setTab(to)}>
              <T variant="display" color={fg} size={40} maxFontSizeMultiplier={1}>
                {compactCount(n)}
              </T>
              <T variant="label" color={fg}>
                {label}
              </T>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 16 }}>
        {(["followers", "following"] as const).map((list) => (
          <Pressable key={list} accessibilityRole="link" onPress={() => router.push(`/user/${p.username}/${list}`)} style={{ minHeight: 44, justifyContent: "center" }}>
            <T variant="small" size={16}>
              <T variant="bold">{compactCount(list === "followers" ? p.followerCount : p.followingCount)}</T> {list === "followers" && p.followerCount === 1 ? "follower" : list}
            </T>
          </Pressable>
        ))}
        {p.followsMe ? <T variant="label">Follows you</T> : null}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: -14 }}>
        {p.isMe ? (
          <>
            <Button size="sm" variant="outline" label="Edit profile" onPress={() => router.push("/edit-profile")} />
            <Button size="sm" variant="outline" label="Recipe box" icon={(f) => <BookmarkSimple size={17} color={f} />} onPress={() => router.push("/box")} />
            <View style={{ flex: 1 }} />
            <IconButton label="Settings" onPress={() => router.push("/settings")}>
              <GearSix size={25} color={c.ink} />
            </IconButton>
          </>
        ) : (
          <>
            {p.isBlocked ? null : (
              <>
                <FollowButton key={String(p.isFollowing)} username={p.username} following={p.isFollowing} />
                <Button size="sm" variant="outline" label="Message" onPress={() => signedIn(() => router.push(`/messages/${p.username}`))} />
              </>
            )}
            <View style={{ flex: 1 }} />
            <IconButton label="More options" onPress={menu}>
              <DotsThree size={28} color={c.ink} weight="bold" />
            </IconButton>
          </>
        )}
      </View>

      {p.isBlocked ? null : (
        <>
          <View style={{ gap: 10 }}>
            <T variant="bold" size={18}>
              This week
            </T>
            <WeekPlates days={p.cookedDays} name={p.name} isMe={p.isMe} />
          </View>
          {p.kitchenGear.length || p.isMe ? (
            <View style={{ gap: 10 }}>
              <T variant="bold" size={18}>
                On the counter
              </T>
              {p.kitchenGear.length ? (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                  {p.kitchenGear.map((g) => (
                    <View key={g} style={{ backgroundColor: c.wash, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 7 }}>
                      <T variant="label" size={15}>
                        {gearLabel(g)}
                      </T>
                    </View>
                  ))}
                </View>
              ) : (
                <T variant="small" size={16}>
                  Nothing yet.{" "}
                  <T variant="label" onPress={() => router.push("/kitchen")} style={{ textDecorationLine: "underline" }}>
                    Set out your tawa and cooker
                  </T>
                </T>
              )}
            </View>
          ) : null}
          <Tabs items={[["recipes", "Recipes"], ["cooked", "Cooked"], ["help", "Kitchen help"]] as const} value={tab} onChange={setTab} />
        </>
      )}
    </View>
  );
}

function Cooked({ p, first }: { p: Profile; first: string }) {
  const c = useTheme();
  const q = useQuery({ queryKey: ["profile-cooked", p.username], queryFn: () => api<{ items: CookLog[] }>(`/users/${p.username}/cooked?limit=100`) });
  if (q.isPending) return <RowsSkeleton n={3} />;
  if (q.isError) return <Failed error={q.error} onRetry={() => q.refetch()} />;
  if (!q.data.items.length)
    return p.isMe ? (
      <Empty title="Nothing cooked yet" action={{ label: "Find something to cook", onPress: () => router.push("/") }}>
        Make someone&apos;s recipe, tap “I made this”, and how it went shows up here.
      </Empty>
    ) : (
      <Empty title="Nothing cooked yet">{`When ${first} makes someone's recipe, it shows up here.`}</Empty>
    );
  return q.data.items.map((l, i) => (
    <View key={l.id} style={{ borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
      <CookRow log={l} />
    </View>
  ));
}

function HelpTab({ p, first }: { p: Profile; first: string }) {
  const c = useTheme();
  const { viewer } = useViewer();
  const q = useQuery({ queryKey: ["profile-help", p.username, viewer?.id ?? null], queryFn: () => api<{ asked: QuestionSummary[]; answered: GivenAnswer[] }>(`/users/${p.username}/help?limit=50`) });
  if (q.isPending) return <RowsSkeleton n={3} />;
  if (q.isError) return <Failed error={q.error} onRetry={() => q.refetch()} />;
  const { asked, answered } = q.data;
  if (!asked.length && !answered.length)
    return p.isMe ? (
      <Empty title="No questions, no answers" action={{ label: "See who's stuck", onPress: () => router.push("/help") }}>
        Somebody out there has the problem you fixed last week.
      </Empty>
    ) : (
      <Empty title="Quiet so far">{`${first} hasn't asked or answered anything yet.`}</Empty>
    );
  return (
    <View style={{ gap: 26 }}>
      {answered.length ? (
        <View>
          <T variant="title">Answered</T>
          {answered.map((a) => (
            <Pressable key={a.id} accessibilityRole="link" onPress={() => router.push(`/question/${a.question.id}`)} style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: c.line, gap: 5 }}>
              <T variant="bold">{a.question.title}</T>
              <View style={a.isSolution ? { borderLeftWidth: 4, borderColor: c.basil, paddingLeft: 12 } : null}>
                <T numberOfLines={3}>{a.body}</T>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                {a.isSolution ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <CheckCircle size={16} color={c.basil} weight="fill" />
                    <T variant="bold" size={14.5} color={c.basil}>
                      Worked for {a.question.askedBy.split(" ")[0]}
                    </T>
                  </View>
                ) : null}
                <T variant="small">{[a.helpfulCount ? `Helped ${a.helpfulCount}` : null, whenInWords(a.createdAt)].filter(Boolean).join(", ")}</T>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
      {asked.length ? (
        <View>
          <T variant="title">Asked</T>
          {asked.map((x) => (
            <QuestionCard key={x.id} q={x} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
