import { Tabs } from "expo-router";
import { House, PlusCircle, Question, UserCircle, type Icon } from "phosphor-react-native";

import { FridgeIcon } from "@/components/icons";
import { fonts, useTheme } from "@/lib/theme";

export default function TabsLayout() {
  const c = useTheme();
  const icon = (Glyph: Icon) =>
    function TabIcon({ focused, color }: { focused: boolean; color: unknown }) {
      return <Glyph size={26} color={color as string} weight={focused ? "fill" : "regular"} />;
    };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.ink2,
        tabBarStyle: { backgroundColor: c.counter, borderTopColor: c.line, elevation: 0 },
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12 },
        tabBarAllowFontScaling: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: c.counter },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Feed", tabBarIcon: icon(House) }} />
      <Tabs.Screen name="fridge" options={{ title: "Fridge", tabBarIcon: ({ focused, color }) => <FridgeIcon color={color as string} filled={focused} cut={c.counter} /> }} />
      <Tabs.Screen name="new" options={{ title: "New recipe", tabBarIcon: icon(PlusCircle) }} />
      <Tabs.Screen name="help" options={{ title: "Help", tabBarIcon: icon(Question) }} />
      <Tabs.Screen name="me" options={{ title: "You", tabBarIcon: icon(UserCircle) }} />
    </Tabs>
  );
}
