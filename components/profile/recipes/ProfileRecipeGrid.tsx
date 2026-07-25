import RecipeCard from "@/components/recipe/RecipeCard";

type Recipe = {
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
  recipes: Recipe[];
};

export default function ProfileRecipeGrid({
  recipes,
}: Props) {
  return (
    <div
      className="
        grid
        gap-6
        md:grid-cols-2
        xl:grid-cols-3
      "
    >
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
    </div>
  );
}
