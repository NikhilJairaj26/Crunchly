import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CookMode } from "@/components/recipe/cook-mode";
import { currentViewer } from "@/lib/session";
import { getRecipeBySlug } from "@/lib/services/recipes";

export const metadata: Metadata = { title: "Cooking", robots: { index: false } };

type Props = { params: Promise<{ slug: string }> };

export default function CookPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Cook params={params} />
    </Suspense>
  );
}

async function Cook({ params }: Props) {
  const { slug } = await params;
  const viewer = await currentViewer();
  const recipe = await getRecipeBySlug(slug, viewer?.id ?? null);
  if (!recipe || !recipe.steps.length) notFound();
  return <CookMode recipe={recipe} />;
}
