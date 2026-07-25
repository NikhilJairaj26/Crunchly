import ProfileEmptyRecipes from "./ProfileEmptyRecipes";
import ProfileRecipeGrid from "./ProfileRecipeGrid";

import {
  sectionTitle,
  body,
} from "@/components/theme/typography";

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
  username: string;
  recipes: Recipe[];
};

export default function ProfileRecipeSection({
  username,
  recipes,
}: Props) {
  return (
    <section className="mt-12">
      <header className="mb-8">
        <h2 className={sectionTitle}>
          Recipes
        </h2>

        <p className={`${body} mt-2`}>
          Recipes shared by @{username}
        </p>
      </header>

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
