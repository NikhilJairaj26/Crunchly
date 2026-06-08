export default function ProfileEmptyRecipes() {
  return (
    <div
      className="
        bg-white
        border
        border-dashed
        rounded-3xl
        p-12
        text-center
      "
    >
      <h3 className="text-xl font-semibold">
        No recipes yet
      </h3>

      <p className="text-gray-500 mt-2">
        This user has not shared any
        recipes.
      </p>
    </div>
  );
}