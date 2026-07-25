import RecipeCard from "@/components/recipe/RecipeCard";
import RecipeGrid from "@/components/recipe/RecipeGrid";
import RecipeEmptyState from "@/components/recipe/RecipeEmptyState";

type SavedRecipeItem = {
  id: number;

  recipe: {
    id: number;

    title: string;
    description: string | null;
    slug: string;
    imageUrl: string | null;

    createdAt: Date;

    user: {
      username: string;
      avatarUrl: string | null;
    };

    likesCount: number;
    commentsCount: number;
    savesCount: number;

    likedByMe: boolean;
    savedByMe: boolean;
  };
};

type Props = {
  savedRecipes: SavedRecipeItem[];
};

export default function SavedResults({
  savedRecipes,
}: Props) {
  if (savedRecipes.length === 0) {
    return (
      <RecipeEmptyState
        title="No saved recipes yet"
        message="Recipes you save will show up here."
      />
    );
  }

  return (
    <RecipeGrid columns={2}>
      {savedRecipes.map((saved) => (
        <RecipeCard
          key={saved.id}
          id={saved.recipe.id}
          title={saved.recipe.title}
          description={saved.recipe.description}
          username={saved.recipe.user.username}
          avatarUrl={saved.recipe.user.avatarUrl}
          slug={saved.recipe.slug}
          imageUrl={saved.recipe.imageUrl}
          likesCount={saved.recipe.likesCount}
          commentsCount={saved.recipe.commentsCount}
          savesCount={saved.recipe.savesCount}
          likedByMe={saved.recipe.likedByMe}
          savedByMe={saved.recipe.savedByMe}
          createdAt={saved.recipe.createdAt}
        />
      ))}
    </RecipeGrid>
  );
}
