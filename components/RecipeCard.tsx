import Link from "next/link";
import Image from "next/image";

type RecipeCardProps = {
  title: string;
  description: string | null;
  username: string;
  slug: string;
  imageUrl?: string | null;
};

export default function RecipeCard({
  title,
  description,
  username,
  slug,
  imageUrl,
}: RecipeCardProps) {
  return (
    <div className="
      bg-white
      rounded-3xl
      overflow-hidden
      shadow-sm
      hover:shadow-lg
      transition
      border
      border-gray-100
    ">
      {imageUrl && (
        <Link href={`/recipes/${slug}`}>
          <Image
            src={imageUrl}
            alt={title}
            width={800}
            height={600}
            className="
              w-full
              h-72
              object-cover
            "
          />
        </Link>
      )}

      <div className="p-5">
        <Link href={`/recipes/${slug}`}>
          <h2 className="
            text-2xl
            font-bold
            mb-2
            hover:text-amber-700
            transition
          ">
            {title}
          </h2>
        </Link>

        <p className="
          text-gray-600
          line-clamp-3
          mb-4
        ">
          {description}
        </p>

        <div className="
          pt-4
          border-t
          flex
          items-center
          justify-between
        ">
          <Link
            href={`/users/${username}`}
            className="
              text-sm
              font-medium
              text-gray-700
              hover:text-amber-700
            "
          >
            @{username}
          </Link>

          <Link
            href={`/recipes/${slug}`}
            className="
              text-sm
              font-medium
              text-amber-700
            "
          >
            View →
          </Link>
        </div>
      </div>
    </div>
  );
}