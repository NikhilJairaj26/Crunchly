import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { RecipeEditor } from "@/components/editor/recipe-editor";
import { getSettings } from "@/lib/services/settings";
import { requireViewer } from "@/lib/session";
import { getRecipeBySlug } from "@/lib/services/recipes";

export const metadata: Metadata = { title: "Edit recipe", robots: { index: false } };

type Props = { params: Promise<{ slug: string }> };

export default function EditRecipePage({ params }: Props) {
  return (
    <>
      <h1 className="display mb-8 text-3xl">Edit recipe</h1>
      <Suspense fallback={null}>
        <Editor params={params} />
      </Suspense>
    </>
  );
}

async function Editor({ params }: Props) {
  const { slug } = await params;
  const viewer = await requireViewer(`/r/${slug}/edit`);
  const recipe = await getRecipeBySlug(slug, viewer.id);
  if (!recipe || !recipe.isOwner) notFound();
  return <RecipeEditor recipe={recipe} ai={(await getSettings()).aiEnabled} />;
}
