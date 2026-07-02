import Image from "next/image";
import Link from "next/link";

type Props = {
  imageUrl: string;
  title: string;
  slug: string;
};

export default function RecipeImageCover({
  imageUrl,
 title,
  slug,
}: Props) {
  return (
    <Link
      href={`/recipes/${slug}`}
      className="
        group
        relative
        block

        h-72
        overflow-hidden
      "
    >
      <Image
        src={imageUrl}
        alt={title}
        fill
        className="
          object-cover

          duration-700

          group-hover:scale-105
        "
      />

      <div
        className="
          absolute
          inset-0

          bg-gradient-to-t

          from-black/35

          via-transparent

          to-transparent
        "
      />
    </Link>
  );
}