import ProfileEmptyRecipes from "./ProfileEmptyRecipes";
import ProfileRecipeGrid from "./ProfileRecipeGrid";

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
  username: string;
  recipes: Recipe[];
};

export default function ProfileRecipeSection({
  username,
  recipes,
}: Props) {
  return (
    <section>
      <div className="mb-6">
        <h2 className="text-2xl font-bold">
          Recipes
        </h2>

        <p className="text-gray-500 mt-1">
          Recipes shared by @{username}
        </p>
      </div>

      {recipes.length === 0 ? (
        <ProfileEmptyRecipes />
      ) : (
        <ProfileRecipeGrid
          recipes={recipes}
        />
      )}
    </section>
  );
}