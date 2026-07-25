import type { FeedRecipe } from "@/lib/recipes/feed";

import { PageSection, SectionHeader } from "@/components/theme";

import RecipeCard from "@/components/recipe/RecipeCard";
import RecipeGrid from "@/components/recipe/RecipeGrid";
import RecipeEmptyState from "@/components/recipe/RecipeEmptyState";

type Props = {
  recipes: FeedRecipe[];
};

export default function FeaturedRecipes({
  recipes,
}: Props) {
  return (
    <PageSection className="py-16">
      <SectionHeader
        title="Featured Recipes"
        description="Fresh creations from the CrunchLy community."
      />

      {recipes.length === 0 ? (
        <RecipeEmptyState
          title="No recipes yet 🍳"
          message="Be the first person to share a recipe."
        />
      ) : (
        <RecipeGrid>
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              id={recipe.id}
              title={recipe.title}
              description={recipe.description}
              username={recipe.chef.username}
              avatarUrl={recipe.chef.avatarUrl}
              slug={recipe.slug}
              imageUrl={recipe.imageUrl}
              likesCount={recipe.likesCount}
              commentsCount={recipe.commentsCount}
              savesCount={recipe.savesCount}
              likedByMe={recipe.likedByMe}
              savedByMe={recipe.savedByMe}
              createdAt={recipe.createdAt}
            />
          ))}
        </RecipeGrid>
      )}
    </PageSection>
  );
}
