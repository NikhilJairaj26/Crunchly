import { Image } from "expo-image";
import { router } from "expo-router";
import { ForkKnife, HandPalm } from "phosphor-react-native";
import { memo } from "react";
import { Pressable, View } from "react-native";

import { whenInWords } from "@/shared/format";
import type { QuestionSummary } from "@/shared/types";
import { useViewer } from "@/lib/hooks";
import { useStuck } from "@/lib/mutations";
import { useTheme } from "@/lib/theme";
import { Avatar } from "./avatar";
import { T } from "./ui";

const first = (name: string) => name.split(" ")[0];
const answers = (n: number) => (n === 0 ? "No answers yet" : n === 1 ? "1 answer" : `${n} answers`);

/** "Stuck on this too": a hand up, so the questions most people share rise. */
export function StuckButton({ q, tall }: { q: QuestionSummary; tall?: boolean }) {
  const c = useTheme();
  const { viewer } = useViewer();
  const stuck = useStuck();
  const mine = q.author.id === viewer?.id;
  const fg = q.stuckByMe ? c.haldiInk : c.ink;
  return (
    <Pressable
      onPress={() => stuck(q)}
      disabled={mine}
      accessibilityRole="button"
      accessibilityState={{ selected: q.stuckByMe, disabled: mine }}
      accessibilityLabel={mine ? `${q.stuckCount} others are stuck on this too` : `Stuck on this too. ${q.stuckCount} so far`}
      style={[{ borderRadius: 12, backgroundColor: q.stuckByMe ? c.haldi : tall ? c.wash : c.counter, alignItems: "center", justifyContent: "center" }, tall ? { width: 62, minHeight: 74, gap: 2 } : { minHeight: 44, flexDirection: "row", gap: 6, paddingHorizontal: 12 }]}
    >
      <HandPalm size={tall ? 22 : 19} color={fg} weight={q.stuckByMe ? "fill" : "regular"} />
      {q.stuckCount ? (
        <T variant="bold" color={fg} size={tall ? 18 : 15}>
          {q.stuckCount}
        </T>
      ) : null}
      <T variant="bold" color={fg} size={tall ? 12.5 : 15} maxFontSizeMultiplier={1.1}>
        {tall ? (q.stuckCount ? "stuck" : mine ? "asked" : "me too") : mine && !q.stuckCount ? "you asked" : "stuck on this too"}
      </T>
    </Pressable>
  );
}

/** A Kitchen help question. "row" is a line on the board; "card" sits between dishes in the feed. */
export const QuestionCard = memo(function QuestionCard({ q, layout = "row" }: { q: QuestionSummary; layout?: "card" | "row" }) {
  const c = useTheme();
  const row = layout === "row";
  const body = (
    <>
      <T variant="title" size={row ? 21 : 26}>
        {q.title}
      </T>
      {row ? (
        <T variant="small" style={{ marginTop: 5 }}>
          {first(q.author.name)}, {whenInWords(q.createdAt)}.{" "}
          <T variant={q.answerCount ? "small" : "bold"} size={14.5} color={q.answerCount ? undefined : c.beet}>
            {answers(q.answerCount)}
          </T>
        </T>
      ) : null}
      {q.solution ? (
        <View style={{ borderLeftWidth: 4, borderColor: c.basil, paddingLeft: 12, marginTop: 10 }}>
          <T numberOfLines={3}>{q.solution.body}</T>
          <T variant="small">
            <T variant="bold" size={14.5} color={c.basil}>
              Worked for {first(q.author.name)}.
            </T>{" "}
            From {first(q.solution.by)}
          </T>
        </View>
      ) : q.excerpt ? (
        <T variant="small" size={16} numberOfLines={2} style={{ marginTop: 7 }}>
          {q.excerpt}
        </T>
      ) : null}
      {q.photoUrl && !row ? <Image alt="" source={q.photoUrl} cachePolicy="memory-disk" contentFit="cover" style={{ aspectRatio: 4 / 3, borderRadius: 12, marginTop: 12, backgroundColor: c.wash2 }} /> : null}
      {q.recipe ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 9 }}>
          <ForkKnife size={15} color={c.ink2} />
          <T variant="small" numberOfLines={1} style={{ flexShrink: 1 }}>
            About <T variant="label" size={14.5}>{q.recipe.title}</T>
          </T>
        </View>
      ) : null}
    </>
  );
  const open = () => router.push(`/question/${q.id}`);
  if (row)
    return (
      <View style={{ flexDirection: "row", gap: 13, paddingVertical: 17 }}>
        <StuckButton q={q} tall />
        <Pressable accessibilityRole="link" onPress={open} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.65 : 1 })}>
          {body}
        </Pressable>
      </View>
    );
  return (
    <Pressable accessibilityRole="link" onPress={open} style={{ backgroundColor: c.wash, borderRadius: 18, padding: 18 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 14 }}>
        <Avatar name={q.author.name} username={q.author.username} image={q.author.image} size={42} />
        <View style={{ flex: 1 }}>
          <T variant="bold" numberOfLines={1}>
            {q.author.name}
          </T>
          <T variant="small" style={{ lineHeight: 18 }}>
            {q.solved ? "asked in Kitchen help" : "is stuck, in Kitchen help"}
          </T>
        </View>
      </View>
      {body}
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 16 }}>
        <StuckButton q={q} />
        <T variant="bold" size={15} color={q.answerCount ? undefined : c.beet}>
          {answers(q.answerCount)}
        </T>
      </View>
    </Pressable>
  );
});
