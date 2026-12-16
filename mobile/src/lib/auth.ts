import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";

import { API_URL } from "./config";

/** Session cookies live in the device keychain / keystore, never in plain storage. */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    usernameClient(),
    expoClient({
      scheme: "crunchly",
      storagePrefix: "crunchly",
      storage: SecureStore,
    }),
  ],
});

export const { useSession } = authClient;
