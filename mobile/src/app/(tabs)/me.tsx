import { View } from "react-native";

import { ProfileView } from "@/components/profile-view";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { TopBar } from "@/components/top-bar";
import { useViewer } from "@/lib/hooks";

export default function Me() {
  const { viewer, isPending } = useViewer();
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="You" />
      {isPending ? null : viewer ? <ProfileView username={viewer.username} /> : <SignInPrompt title="Nobody's home" body="Log in to see your recipes, what you've cooked and your Recipe box." />}
    </View>
  );
}
