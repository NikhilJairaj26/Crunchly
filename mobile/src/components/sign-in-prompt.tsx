import { router } from "expo-router";
import { View } from "react-native";

import { GUTTER } from "@/lib/theme";
import { Button, T } from "./ui";

export function SignInPrompt({ title, body }: { title: string; body: string }) {
  return (
    <View style={{ padding: GUTTER, paddingTop: 36, gap: 14 }}>
      <T variant="display">{title}</T>
      <T variant="small" size={17.5}>
        {body}
      </T>
      <View style={{ flexDirection: "row", gap: 10, marginTop: 6 }}>
        <Button size="lg" label="Join CrunchLy" onPress={() => router.push("/signup")} />
        <Button size="lg" variant="wash" label="Log in" onPress={() => router.push("/login")} />
      </View>
    </View>
  );
}
