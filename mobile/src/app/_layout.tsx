import { FamiljenGrotesk_400Regular, FamiljenGrotesk_500Medium, FamiljenGrotesk_600SemiBold, FamiljenGrotesk_700Bold, useFonts } from "@expo-google-fonts/familjen-grotesk";
import { defaultShouldDehydrateQuery } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { SheetHost } from "@/components/sheets";
import { Toaster } from "@/components/toaster";
import { UpdateGate } from "@/components/update-gate";
import { mayKeep, persister, queryClient } from "@/lib/query";
import { fonts, useTheme } from "@/lib/theme";
import { APP_VERSION, useUpdatedToast } from "@/lib/updates";

SplashScreen.preventAutoHideAsync();

const WEEK = 1000 * 60 * 60 * 24 * 7;

export default function RootLayout() {
  const c = useTheme();
  const [loaded, failed] = useFonts({ FamiljenGrotesk_400Regular, FamiljenGrotesk_500Medium, FamiljenGrotesk_600SemiBold, FamiljenGrotesk_700Bold });
  const ready = loaded || Boolean(failed);
  useUpdatedToast();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister, maxAge: WEEK, buster: APP_VERSION, dehydrateOptions: { shouldDehydrateQuery: (q) => mayKeep(q.queryKey) && defaultShouldDehydrateQuery(q) } }}
    >
      <StatusBar style="auto" />
      <UpdateGate>
        <Stack
          screenOptions={{
            title: "",
            headerTintColor: c.ink,
            headerStyle: { backgroundColor: c.counter },
            headerTitleStyle: { fontFamily: fonts.bold, fontSize: 19 },
            headerShadowVisible: false,
            headerBackButtonDisplayMode: "minimal",
            contentStyle: { backgroundColor: c.counter },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="recipe/[slug]/cook" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="recipe/[slug]/edit" options={{ title: "Edit recipe" }} />
          <Stack.Screen name="search" options={{ title: "Search" }} />
          <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
          <Stack.Screen name="messages/index" options={{ title: "Messages" }} />
          <Stack.Screen name="box" options={{ title: "Recipe box" }} />
          <Stack.Screen name="settings" options={{ title: "Settings" }} />
          <Stack.Screen name="kitchen" options={{ title: "Your kitchen" }} />
          <Stack.Screen name="edit-profile" options={{ title: "Edit profile" }} />
          <Stack.Screen name="ask" options={{ title: "Ask the kitchen" }} />
          <Stack.Screen name="question/[id]" options={{ title: "Kitchen help" }} />
          <Stack.Screen name="welcome" options={{ headerShown: false, gestureEnabled: false }} />
        </Stack>
        <SheetHost />
        <Toaster />
      </UpdateGate>
    </PersistQueryClientProvider>
  );
}
