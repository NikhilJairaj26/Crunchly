import type { Metadata } from "next";
import { Suspense } from "react";

import { RecipeEditor } from "@/components/editor/recipe-editor";
import { getSettings } from "@/lib/services/settings";
import { requireViewer } from "@/lib/session";

export const metadata: Metadata = { title: "New recipe" };

export default function NewRecipePage() {
  return (
    <>
      <h1 className="display mb-8 text-3xl">New recipe</h1>
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
    </>
  );
}

async function Gate() {
  await requireViewer("/new");
  return <RecipeEditor ai={(await getSettings()).aiEnabled} />;
}
