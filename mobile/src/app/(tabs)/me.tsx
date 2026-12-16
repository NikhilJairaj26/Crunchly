import { SafeAreaView } from "react-native-safe-area-context";

import { ProfileView } from "@/components/profile-view";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Loading } from "@/components/ui";
import { useSession } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function MeScreen() {
  const c = useTheme();
  const { data, isPending } = useSession();
  if (isPending) return <Loading />;
  const username = (data?.user as { username?: string } | undefined)?.username;
  if (!username) return <SignInPrompt title="Your kitchen" body="Share recipes, save the ones you want to cook, and follow cooks you like." />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }} edges={["top"]}>
      <ProfileView username={username} />
    </SafeAreaView>
  );
}
