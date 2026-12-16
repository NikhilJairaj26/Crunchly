import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient } from "@tanstack/react-query";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";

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
