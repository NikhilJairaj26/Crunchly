import Link from "next/link";

type RecipeCardProps = {
  title: string;
  description: string | null;
  username: string;
  slug: string;
};

export default function RecipeCard({
  title,
  description,
  username,
  slug,
}: RecipeCardProps) {
  return (
    <div className="border rounded p-4 mb-4">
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