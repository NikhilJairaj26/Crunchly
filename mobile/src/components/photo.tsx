import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Camera, X } from "phosphor-react-native";
import { useState } from "react";
import { ActivityIndicator, Linking, Pressable, View, type StyleProp, type ViewStyle } from "react-native";

import { errorText, uploadImage } from "@/lib/api";
import { openSheet } from "@/lib/sheets";
import { useTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { IconButton, T } from "./ui";

/** Makes a phone photo small enough to send quickly. */
async function shrink(uri: string, width: number, height: number, max: number) {
  const context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > max) context.resize(width > height ? { width: max } : { height: max });
  const image = await context.renderAsync();
  return (await image.saveAsync({ compress: 0.85, format: SaveFormat.JPEG })).uri;
}

async function take(from: "camera" | "library", max: number) {
  if (from === "camera") {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      if (perm.canAskAgain) return null;
      openSheet({ kind: "menu", title: "The camera is switched off for CrunchLy", items: [{ label: "Open settings", onPress: () => void Linking.openSettings() }] });
      return null;
    }
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1 };
  const res = from === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (res.canceled) return null;
  const a = res.assets[0];
  return shrink(a.uri, a.width, a.height, max);
}

/** Asks "camera or photos?", then hands back a small JPEG on the phone. */
export function choosePhoto(onPhoto: (uri: string) => void, max = 1600) {
  const go = (from: "camera" | "library") => () =>
    // Let the sheet finish closing first, or the camera opens behind it.
    void setTimeout(
      () =>
        take(from, max)
          .then((uri) => uri && onPhoto(uri))
          .catch(() => toast.error("Couldn't open that photo. Try another.")),
      350,
    );
  openSheet({ kind: "menu", title: "Add a photo", items: [{ label: "Take a photo", onPress: go("camera") }, { label: "Choose one", onPress: go("library") }] });
}

/** A photo slot: tap to add, tap the cross to take it off. */
export function PhotoField({ value, onChange, kind, label, style }: { value: string | null; onChange: (url: string | null) => void; kind: "cover" | "step" | "avatar" | "message"; label: string; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  const [busy, setBusy] = useState(false);
  const pick = () =>
    choosePhoto(async (uri) => {
      setBusy(true);
      try {
        onChange(await uploadImage(uri, kind));
      } catch (e) {
        toast.error(errorText(e, "Upload failed. Try a different photo."));
      } finally {
        setBusy(false);
      }
    });
  return (
    <View style={[{ borderRadius: 16, overflow: "hidden", backgroundColor: c.wash }, style]}>
      <Pressable onPress={pick} disabled={busy} accessibilityRole="button" accessibilityLabel={value ? "Change photo" : label} style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 6, padding: 10 }}>
        {busy ? <ActivityIndicator color={c.ink2} /> : <Camera size={26} color={c.ink2} />}
        <T variant="label" size={15} color={c.ink2} style={{ textAlign: "center" }}>
          {busy ? "Uploading…" : label}
        </T>
        {value && !busy ? <Image alt="" source={value} contentFit="cover" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} /> : null}
      </Pressable>
      {value && !busy ? (
        <IconButton label="Remove photo" size={32} onPress={() => onChange(null)} style={{ position: "absolute", top: 8, right: 8, backgroundColor: c.ink }}>
          <X size={16} color={c.counter} weight="bold" />
        </IconButton>
      ) : null}
    </View>
  );
}
