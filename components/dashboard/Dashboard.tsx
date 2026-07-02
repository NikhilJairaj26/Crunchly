import type { FeedRecipe } from "@/lib/recipes/feed";

import DashboardContainer from "./layout/DashboardContainer";
import DashboardEmpty from "./layout/DashboardEmpty";
import DashboardFeed from "./layout/DashboardFeed";
import DashboardGrid from "./layout/DashboardGrid";
import DashboardHero from "./layout/DashboardHero";

import RecipeCard from "../recipe/RecipeCard";

type DashboardProps = {
  recipes: FeedRecipe[];
};

export default function Dashboard({
  recipes,
}: DashboardProps) {
    return (
    <>

        <DashboardContainer>
        <DashboardFeed>
            <DashboardHero />

            {recipes.length === 0 ? (
            <DashboardEmpty />
            ) : (
            <DashboardGrid>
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
            </DashboardGrid>
            )}
        </DashboardFeed>
        </DashboardContainer>
    </>
    );
}