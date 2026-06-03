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
    <div className="border rounded p-4 mb-4">
        {imageUrl && (
        <Image
            src={imageUrl}
            alt={title}
            width={800}
            height={400}
            className="w-full h-64 object-cover rounded mb-4"
        />
        )}
      <Link href={`/recipes/${slug}`}>
        <h2 className="text-xl font-bold hover:underline">
          {title}
        </h2>
      </Link>

      <p>{description}</p>

      <p className="text-sm text-gray-500 mt-2">
        By{" "}
        <Link
          href={`/users/${username}`}
          className="underline"
        >
          {username}
        </Link>
      </p>
    </div>
  );
}