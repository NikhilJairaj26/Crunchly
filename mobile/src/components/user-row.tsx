import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import type { UserSummary } from "@/shared/types";
import { Avatar } from "./avatar";
import { T } from "./ui";

export function UserRow({ user, right }: { user: UserSummary; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Link href={`/user/${user.username}`} asChild>
        <Pressable style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12 }} accessibilityRole="link">
          <Avatar name={user.name} username={user.username} image={user.image} size={44} />
          <View style={{ flexShrink: 1 }}>
            <T variant="label" numberOfLines={1}>
              {user.name}
            </T>
            <T variant="muted" numberOfLines={1}>
              @{user.username}
            </T>
          </View>
        </Pressable>
      </Link>
      {right}
    </View>
  );
}
