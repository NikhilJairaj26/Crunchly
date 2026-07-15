import type { FeedRecipe } from "@/lib/recipes/feed";

import {
  Container,
  Stack,
  PageSection,
  Panel,
  KitchenCard,
  SectionHeader,
} from "@/components/theme";

import DashboardEmpty from "./sections/DashboardEmpty";
import DashboardFeed from "./sections/DashboardFeed";
import DashboardGrid from "./sections/DashboardGrid";
import DashboardHero from "./sections/DashboardHero";

import RecipeCard from "../recipe/RecipeCard";

type DashboardProps = {
  recipes: FeedRecipe[];
};

export default function Dashboard({
  recipes,
}: DashboardProps) {
    return (
    <>

        <Container>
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
        </Container>
    </>
    );
}