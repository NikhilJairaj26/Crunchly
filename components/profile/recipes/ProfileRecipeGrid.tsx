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

  comments: {
    id: number;
  }[];

  likes: {
    id: number;
  }[];

  savedBy: {
    id: number;
  }[];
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
          slug={recipe.slug}
          imageUrl={recipe.imageUrl}
          avatarUrl={recipe.user.avatarUrl}
          likesCount={recipe.likes.length}
          commentsCount={
            recipe.comments.length
          }
          savesCount={
            recipe.savedBy.length
          }
          createdAt={recipe.createdAt}
        />
      ))}
    </div>
  );
}