type Props = {
  description: string | null;
};

export default function RecipeDescription({
  description,
}: Props) {
  return (
    <p
      className="
        leading-7

        text-gray-600

        line-clamp-3
      "
    >
      {description}
    </p>
  );
}