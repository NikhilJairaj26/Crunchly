import RecipeChef from "./RecipeChef";
import RecipeMeta from "../meta/RecipeMeta";

type Props = {
  username: string;
  avatarUrl?: string | null;
  createdAt: Date;
};

export default function RecipeHeader({
  username,
  avatarUrl,
  createdAt,
}: Props) {
  return (
    <header
      className="
        flex
        items-start
        justify-between
        gap-4
      "
    >
      <RecipeChef
        username={username}
        avatarUrl={avatarUrl}
      />

      <RecipeMeta
        createdAt={createdAt}
      />
    </header>
  );
}