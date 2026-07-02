import KitchenCard from "@/components/theme/KitchenCard";
import {
  sectionTitle,
  body,
} from "@/components/theme/typography";

export default function ProfileEmptyRecipes() {
  return (
    <KitchenCard
      className="
        p-12
        text-center
        border-dashed
      "
    >
      <h3 className={sectionTitle}>
        No recipes yet
      </h3>

      <p className={`${body} mt-3`}>
        This user hasn't shared any recipes yet.
      </p>
    </KitchenCard>
  );
}