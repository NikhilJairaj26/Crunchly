type Props = {
  title: string;
  message: string;
};

export default function RecipeEmptyState({
  title,
  message,
}: Props) {
  return (
    <div className="text-center py-16">
      <h3 className="text-2xl font-semibold">
        {title}
      </h3>

      <p className="text-gray-500 mt-2">
        {message}
      </p>
    </div>
  );
}
