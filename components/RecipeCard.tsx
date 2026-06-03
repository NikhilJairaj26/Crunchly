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
    <div className="border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition mb-6 bg-white">
      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-64 object-cover"
        />
      )}

      <div className="p-4">
        <Link href={`/recipes/${slug}`}>
          <h2 className="text-2xl font-bold hover:underline mb-2">
            {title}
          </h2>
        </Link>

        <p className="text-gray-600 line-clamp-3">
          {description}
        </p>

        <div className="mt-4 pt-3 border-t">
          <p className="text-sm text-gray-500">
            By{" "}
            <Link
              href={`/users/${username}`}
              className="underline"
            >
              {username}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}