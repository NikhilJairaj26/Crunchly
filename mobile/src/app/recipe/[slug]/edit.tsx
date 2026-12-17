import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import type { RecipeDetail } from "@/shared/types";
import { RecipeEditor } from "@/components/recipe-editor";
import { Empty, Failed, Skeleton } from "@/components/ui";
import { api } from "@/lib/api";
import { useViewer } from "@/lib/hooks";
import { GUTTER } from "@/lib/theme";

export default function EditRecipe() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { viewer } = useViewer();
  const q = useQuery({ queryKey: ["recipe", slug, viewer?.id ?? null], queryFn: () => api<RecipeDetail>(`/recipes/by-slug/${slug}`) });
  if (q.data?.isOwner) return <RecipeEditor recipe={q.data} />;
  return <View style={{ padding: GUTTER }}>{q.isPending ? <Skeleton style={{ height: 300 }} /> : q.isError ? <Failed error={q.error} onRetry={() => q.refetch()} /> : <Empty title="This one isn't yours">Only the cook who wrote it can change it.</Empty>}</View>;
}
