import RecipeCard from "@/components/recipe/RecipeCard";
import RecipeGrid from "@/components/recipe/RecipeGrid";
import RecipeEmptyState from "@/components/recipe/RecipeEmptyState";

type SearchRecipe = {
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

type Props = {
  recipes: SearchRecipe[];
};

export default function SearchResults({
  recipes,
}: Props) {
  if (recipes.length === 0) {
    return (
      <RecipeEmptyState
        title="No matching recipes found"
        message="Try a different search term."
      />
    );
  }

  return (
    <RecipeGrid list>
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          id={recipe.id}
          title={recipe.title}
          description={recipe.description}
          username={recipe.user.username}
          avatarUrl={recipe.user.avatarUrl}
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
  );
}
