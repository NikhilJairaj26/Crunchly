import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";

import { errorText, sendFile } from "./api";
import { toast } from "./toast";

/** The server takes up to about 10 minutes. */
const LIMIT = 9 * 60;

/** Records your voice and hands back the words. */
export function useDictation(onWords: (text: string) => void) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const { durationMillis } = useAudioRecorderState(recorder, 500);
  const [state, setState] = useState<"idle" | "recording" | "hearing" | "denied">("idle");
  const seconds = state === "recording" ? Math.floor(durationMillis / 1000) : 0;

  async function start() {
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) return setState("denied");
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setState("recording");
    } catch {
      toast.error("Couldn't start the mic. Try again.");
    }
  }

  async function stop() {
    setState("hearing");
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
      if (!recorder.uri) throw new Error("empty");
      const { text } = await sendFile<{ text: string }>("/ai/transcribe", "audio", { uri: recorder.uri, name: "recipe.m4a", type: "audio/mp4" });
      if (text) onWords(text);
      else toast("Didn't catch anything. Try again a little closer to the mic.");
    } catch (e) {
      toast.error(errorText(e, "Couldn't hear that."));
    } finally {
      setState("idle");
    }
  }

  const stopRef = useRef(stop);
  useEffect(() => {
    stopRef.current = stop;
  });
  const tooLong = seconds >= LIMIT;
  useEffect(() => {
    if (tooLong) void stopRef.current();
  }, [tooLong]);

  return { state, seconds, toggle: () => void (state === "recording" ? stop() : start()) };
}
