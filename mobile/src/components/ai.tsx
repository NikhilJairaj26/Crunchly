import { ChatCircleDots, Microphone, PaperPlaneRight, Sparkle, Stop } from "phosphor-react-native";
import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";

import { describeChanges, type AiDraft } from "@/shared/ai-draft";
import { api, errorText } from "@/lib/api";
import { useDictation } from "@/lib/recorder";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { Sheet } from "./sheet";
import { Button, Chip, IconButton, Input, Strip, T } from "./ui";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Say or paste how you make it, and get a recipe you can tidy up. */
export function AiStart({ onDraft, onSkip }: { onDraft: (d: AiDraft) => void; onSkip: () => void }) {
  const c = useTheme();
  const [text, setText] = useState("");
  const [writing, setWriting] = useState(false);
  const mic = useDictation((words) => setText((t) => (t ? `${t}\n${words}` : words)));
  const recording = mic.state === "recording";

  async function write() {
    setWriting(true);
    try {
      onDraft(await api<AiDraft>("/ai/recipe", { method: "POST", json: { text } }));
    } catch (e) {
      toast.error(errorText(e, "The helper couldn't write that. Try again."));
      setWriting(false);
    }
  }

  return (
    <View style={{ backgroundColor: c.wash, borderRadius: 20, padding: 18, gap: 15 }}>
      <View style={{ gap: 6 }}>
        <T variant="display" size={33}>
          Just tell us how you make it.
        </T>
        <T variant="small" size={16}>
          Talk it through like you would to a friend, or paste it from your notes. We&apos;ll turn it into a recipe you can tidy up.
        </T>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={recording ? "Stop recording" : "Record the recipe"} disabled={mic.state === "hearing" || writing} onPress={mic.toggle} style={{ width: 68, height: 68, borderRadius: 34, alignItems: "center", justifyContent: "center", backgroundColor: recording ? c.beet : c.accent }}>
          {mic.state === "hearing" ? <ActivityIndicator color={c.accentInk} /> : recording ? <Stop size={27} color={c.counter} weight="fill" /> : <Microphone size={30} color={c.accentInk} weight="fill" />}
        </Pressable>
        <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
          <T variant="bold">{recording ? `Listening… ${clock(mic.seconds)}` : mic.state === "hearing" ? "Writing down what you said…" : mic.state === "denied" ? "The mic is switched off" : "Tap to talk"}</T>
          <T variant="small">{recording ? "Tap stop when you're done." : mic.state === "denied" ? "Allow it in your phone's settings, or type below." : "What it is, what goes in, how you cook it, how long."}</T>
        </View>
      </View>
      <Input
        value={text}
        onChangeText={setText}
        multiline
        maxLength={12000}
        accessibilityLabel="Your recipe, in your own words"
        placeholder="So this is my hostel egg curry. Two eggs, boiled. One onion, one tomato. Heat oil, add jeera, fry the onion till brown…"
        style={{ minHeight: 130, maxHeight: 260 }}
      />
      <Button size="lg" label={writing ? "Writing it up…" : "Write my recipe"} pending={writing} disabled={text.trim().length < 20 || mic.state !== "idle"} onPress={write} icon={(fg) => <Sparkle size={19} color={fg} weight="fill" />} />
      <T variant="small">Works with English, Hinglish and Manglish. Nothing is posted until you press Publish.</T>
      <Button variant="outline" label="I'll fill it in myself" onPress={onSkip} />
    </View>
  );
}

type Msg = { from: "you"; text: string } | { from: "helper"; text: string; proposal?: { draft: AiDraft; changes: string[]; status: "open" | "applied" | "dismissed" } };
const SUGGESTIONS = ["Make it serve 1", "Add timers to the steps", "Make it vegetarian", "Shorten the steps", "Estimate the cost per plate"];

/** Ask for a change in plain words. Nothing is touched until you press Apply. */
export function AiHelper({ getDraft, onApply }: { getDraft: () => AiDraft; onApply: (d: AiDraft) => void }) {
  const c = useTheme();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "helper", text: "Tell me what to change and I'll suggest an edit. You decide whether to apply it." }]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const list = useRef<ScrollViewInstance>(null);
  const mic = useDictation((words) => void send(words));
  const recording = mic.state === "recording";

  async function send(text: string) {
    const instruction = text.trim().slice(0, 600);
    if (!instruction) return;
    setInput("");
    setMsgs((m) => [...m, { from: "you", text: instruction }]);
    setPending(true);
    try {
      const before = getDraft();
      const after = await api<AiDraft>("/ai/recipe", { method: "POST", json: { draft: before, instruction } });
      const changes = describeChanges(before, after);
      setMsgs((m) => [...m, changes.length ? { from: "helper", text: after.reply || "Here's what I'd change.", proposal: { draft: after, changes, status: "open" } } : { from: "helper", text: after.reply || "I didn't find anything to change for that. Try saying it another way." }]);
    } catch (e) {
      setMsgs((m) => [...m, { from: "helper", text: errorText(e, "Something went wrong. Try again.") }]);
    } finally {
      setPending(false);
    }
  }

  function settle(i: number, status: "applied" | "dismissed") {
    const msg = msgs[i];
    if (msg.from !== "helper" || !msg.proposal) return;
    if (status === "applied") onApply(msg.proposal.draft);
    setMsgs((m) => m.map((x, j) => (j === i ? { ...msg, proposal: { ...msg.proposal!, status } } : x)));
  }

  return (
    <>
      <Button variant="wash" label="Ask the recipe helper" icon={(fg) => <ChatCircleDots size={21} color={fg} weight="fill" />} onPress={() => setOpen(true)} />
      {open ? (
        <Sheet title="Recipe helper" onClose={() => setOpen(false)}>
          <ScrollView ref={list} onContentSizeChange={() => list.current?.scrollToEnd()} style={{ minHeight: 180, flexShrink: 1 }} contentContainerStyle={{ gap: 10, paddingVertical: 8 }} keyboardShouldPersistTaps="handled">
            {msgs.map((m, i) => (
              <View key={i} style={{ alignSelf: m.from === "you" ? "flex-end" : "flex-start", maxWidth: "90%", gap: 7 }}>
                <View style={{ borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: m.from === "you" ? c.accent : c.wash }}>
                  <T color={m.from === "you" ? c.accentInk : c.ink}>{m.text}</T>
                </View>
                {m.from === "helper" && m.proposal ? (
                  <View style={{ borderRadius: 14, borderWidth: 1.5, borderColor: c.line, padding: 13, gap: 4 }}>
                    {m.proposal.changes.map((x) => (
                      <T key={x} variant="label" size={15}>
                        {x}
                      </T>
                    ))}
                    {m.proposal.status === "open" ? (
                      <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                        <Button size="sm" label="Apply" onPress={() => settle(i, "applied")} />
                        <Button size="sm" variant="ghost" label="No thanks" onPress={() => settle(i, "dismissed")} />
                      </View>
                    ) : (
                      <T variant="small">{m.proposal.status === "applied" ? "Applied to your recipe" : "Left as it was"}</T>
                    )}
                  </View>
                ) : null}
              </View>
            ))}
            {pending || mic.state === "hearing" ? <ActivityIndicator color={c.ink2} style={{ alignSelf: "flex-start", margin: 8 }} /> : null}
          </ScrollView>
          {msgs.length < 3 ? (
            <Strip style={{ marginBottom: 10 }}>
              {SUGGESTIONS.map((s) => (
                <Chip key={s} label={s} onPress={() => !pending && void send(s)} />
              ))}
            </Strip>
          ) : null}
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <IconButton label={recording ? "Stop recording" : "Say it instead"} size={48} disabled={pending || mic.state === "hearing"} onPress={mic.toggle} style={{ backgroundColor: recording ? c.beet : c.wash }}>
              {recording ? <Stop size={20} color={c.counter} weight="fill" /> : <Microphone size={21} color={c.ink} weight="fill" />}
            </IconButton>
            <Input value={input} onChangeText={setInput} multiline maxLength={600} accessibilityLabel="Ask the helper" placeholder={recording ? "Listening…" : "Make it for one person"} style={{ flex: 1, maxHeight: 110 }} />
            <IconButton label="Send" size={48} disabled={pending || !input.trim()} onPress={() => void send(input)} style={{ backgroundColor: c.accent }}>
              <PaperPlaneRight size={21} color={c.accentInk} weight="fill" />
            </IconButton>
          </View>
        </Sheet>
      ) : null}
    </>
  );
}
