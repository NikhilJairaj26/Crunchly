import { X } from "phosphor-react-native";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/lib/theme";
import { Toaster } from "./toaster";
import { IconButton, T } from "./ui";

/** A panel that comes up from the bottom, and stays above the keyboard. */
export function Sheet({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: "rgba(0,0,0,0.45)" }} />
        <View accessibilityViewIsModal style={{ backgroundColor: c.counter, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 18, paddingTop: 14, paddingBottom: insets.bottom + 16, maxHeight: "88%", flexShrink: 1 }}>
          {title ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <T variant="title" style={{ flex: 1 }} numberOfLines={2}>
                {title}
              </T>
              <IconButton label="Close" onPress={onClose} style={{ marginRight: -10 }}>
                <X size={22} color={c.ink} />
              </IconButton>
            </View>
          ) : null}
          {children}
        </View>
      </KeyboardAvoidingView>
      <Toaster />
    </Modal>
  );
}
