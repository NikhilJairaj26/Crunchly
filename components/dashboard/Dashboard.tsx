import type { FeedRecipe } from "@/lib/recipes/feed";

import {
  Container,
} from "@/components/theme";

import DashboardFeed from "./sections/DashboardFeed";
import DashboardHero from "./sections/DashboardHero";

import RecipeCard from "../recipe/RecipeCard";
import RecipeGrid from "../recipe/RecipeGrid";
import RecipeEmptyState from "../recipe/RecipeEmptyState";

type DashboardProps = {
  recipes: FeedRecipe[];
};

export default function Dashboard({
  recipes,
}: DashboardProps) {
  return (
    <Container>
      <DashboardFeed>
        <DashboardHero />

        {recipes.length === 0 ? (
          <RecipeEmptyState
            title="No recipes yet"
            message="Be the first to share one."
          />
        ) : (
          <RecipeGrid dense>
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
      </DashboardFeed>
    </Container>
  );
}
