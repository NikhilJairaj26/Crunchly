import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Updates from "expo-updates";
import { useEffect } from "react";

import { toast } from "./toast";

export const APP_VERSION = Constants.expoConfig?.version ?? "0.0.0";

/** True when `version` comes before `min`, number by number ("1.9.0" is older than "1.10.0"). */
export function isOlder(version: string, min: string) {
  const a = version.split(".").map(Number);
  const b = min.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0);
  return false;
}

const KEY = "crunchly.update";

/** Updates download while you use the app and start on the next launch. This says so, once. */
export function useUpdatedToast() {
  useEffect(() => {
    if (__DEV__ || !Updates.updateId) return;
    void AsyncStorage.getItem(KEY).then((last) => {
      if (last !== Updates.updateId) void AsyncStorage.setItem(KEY, Updates.updateId!);
      if (last && last !== Updates.updateId) toast("Updated");
    });
  }, []);
}
