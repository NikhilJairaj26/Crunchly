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
    <Link href={`/recipes/${slug}`}>
      <div className="border rounded p-4 mb-4 hover:bg-gray-50 cursor-pointer">
        <h2 className="text-xl font-bold">
          {title}
        </h2>

        <p>{description}</p>

        <p className="text-sm text-gray-500">
          By {username}
        </p>
      </div>
    </Link>
  );
}