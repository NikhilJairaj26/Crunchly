import Link from "next/link";

import { PageSection } from "@/components/theme";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <PageSection
      className="
        rounded-3xl
        bg-linear-to-b
        from-amber-50
        to-white
      "
    >
      <div
        className="
          py-24
          text-center
        "
      >
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
          Discover Amazing
          <span className="text-amber-600"> Recipes</span>
        </h1>

        <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
          Share recipes, explore new dishes, and connect with food lovers
          around the world.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button variant="pill" size="pill" asChild>
            <Link href="/dashboard">Browse Recipes</Link>
          </Button>

          <Button variant="pillOutline" size="pill" asChild>
            <Link href="/recipes/new">Share a Recipe</Link>
          </Button>
        </div>
      </div>
    </PageSection>
  );
}
