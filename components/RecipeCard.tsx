type RecipeCardProps = {
  title: string;
  description: string | null;
  username: string;
};

export default function RecipeCard({
  title,
  description,
  username,
}: RecipeCardProps) {
  return (
    <div className="border rounded p-4 mb-4">
      <h2 className="text-xl font-bold">
        {title}
      </h2>

      <p>{description}</p>

      <p className="text-sm text-gray-500">
        By {username}
      </p>
    </div>
  );
}