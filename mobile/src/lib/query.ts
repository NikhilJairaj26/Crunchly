import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, focusManager, onlineManager } from "@tanstack/react-query";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import * as Network from "expo-network";
import { AppState } from "react-native";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Keep data for a week so saved recipes open without signal.
      gcTime: 1000 * 60 * 60 * 24 * 7,
      retry: 1,
    },
  },
});

export const persister = createAsyncStoragePersister({ storage: AsyncStorage, key: "crunchly-cache" });

/** What may be written to the phone's plain storage. Chats, notifications and account details stay in memory. */
const KEPT = new Set(["feed", "home", "tags", "recipe", "around", "box", "shelf", "help", "question", "fridge", "kitchen", "app"]);
export const mayKeep = (key: readonly unknown[]) => KEPT.has(String(key[0]));

// The browser tells React Query about focus and signal by itself. On a phone we have to.
AppState.addEventListener("change", (state) => focusManager.setFocused(state === "active"));
onlineManager.setEventListener((set) => {
  const sub = Network.addNetworkStateListener((s) => set(s.isConnected !== false));
  return () => sub.remove();
});

/** Forget everything about the last person, on this screen and on disk. */
export async function forgetCache() {
  queryClient.clear();
  await persister.removeClient();
}
