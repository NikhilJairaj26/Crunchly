import { router } from "expo-router";
import { View } from "react-native";

import { Button, T } from "./ui";

export function SignInPrompt({ title, body }: { title: string; body: string }) {
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 28, gap: 12 }}>
      <T variant="display">{title}</T>
      <T variant="small" style={{ fontSize: 16, lineHeight: 24 }}>
        {body}
      </T>
      <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
        <Button label="Join CrunchLy" onPress={() => router.push("/signup")} />
        <Button label="Log in" variant="outline" onPress={() => router.push("/login")} />
      </View>
    </View>
  );
}
