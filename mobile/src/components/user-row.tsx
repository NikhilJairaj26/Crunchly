import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import type { UserSummary } from "@/shared/types";
import { api, errorText } from "@/lib/api";
import { useSignedIn, useViewer } from "@/lib/hooks";
import { toast } from "@/lib/toast";
import { Avatar } from "./avatar";
import { Button, T } from "./ui";

export function FollowButton({ username, following, onChange, colors }: { username: string; following: boolean; onChange?: (on: boolean) => void; colors?: { bg: string; fg: string } }) {
  const qc = useQueryClient();
  const signedIn = useSignedIn();
  const [on, setOn] = useState(following);
  const [pending, setPending] = useState(false);
  return (
    <Button
      size="sm"
      label={on ? "Following" : "Follow"}
      variant={on ? "outline" : "primary"}
      colors={colors}
      pending={pending}
      onPress={() =>
        signedIn(async () => {
          setPending(true);
          try {
            await api(`/users/${username}/follow`, { method: on ? "DELETE" : "PUT" });
            Haptics.selectionAsync();
            setOn(!on);
            onChange?.(!on);
            for (const key of ["feed", "profile", "me"]) qc.invalidateQueries({ queryKey: [key] });
          } catch (e) {
            toast.error(errorText(e));
          } finally {
            setPending(false);
          }
        })
      }
    />
  );
}

export function UserRow({ user, right, follow }: { user: UserSummary & { isFollowing?: boolean }; right?: React.ReactNode; follow?: boolean }) {
  const { viewer } = useViewer();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60 }}>
      <Pressable accessibilityRole="link" onPress={() => router.push(`/user/${user.username}`)} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Avatar name={user.name} username={user.username} image={user.image} size={46} />
        <View style={{ flex: 1 }}>
          <T variant="bold" numberOfLines={1}>
            {user.name}
          </T>
          <T variant="small" numberOfLines={1}>
            @{user.username}
          </T>
        </View>
      </Pressable>
      {right ?? (follow && viewer?.id !== user.id ? <FollowButton username={user.username} following={Boolean(user.isFollowing)} /> : null)}
    </View>
  );
}
