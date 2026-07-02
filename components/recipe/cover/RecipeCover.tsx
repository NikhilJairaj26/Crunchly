import RecipeImageCover from "./RecipeImageCover";
import RecipeTitleCover from "./RecipeTitleCover";

type Props = {
  imageUrl?: string | null;
  title: string;
  slug: string;
};

export default function RecipeCover({
  imageUrl,
  title,
  slug,
}: Props) {
  if (imageUrl) {
    return (
      <RecipeImageCover
        imageUrl={imageUrl}
        slug={slug}
        title={title}
      />
    );
  }

  return (
    <RecipeTitleCover
      title={title}
      slug={slug}
    />
  );
}