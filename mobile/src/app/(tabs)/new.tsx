import { View } from "react-native";

import { RecipeEditor } from "@/components/recipe-editor";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { TopBar } from "@/components/top-bar";
import { useViewer } from "@/lib/hooks";

export default function NewRecipe() {
  const { viewer, isPending } = useViewer();
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="New recipe" />
      {isPending ? null : viewer ? <RecipeEditor key={viewer.id} /> : <SignInPrompt title="Got a good one?" body="Join and write it down. Start with the thing people always ask you to make." />}
    </View>
  );
}
