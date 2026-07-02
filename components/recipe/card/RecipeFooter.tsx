import Link from "next/link";

import { ArrowRight } from "lucide-react";

type Props = {
  slug: string;
};

export default function RecipeFooter({
  slug,
}: Props) {
  return (
    <div
      className="
        flex
        items-center
        justify-end

        border-t
        border-amber-100

        pt-6
      "
    >
      <Link
        href={`/recipes/${slug}`}
        className="
          inline-flex
          items-center
          gap-2

          rounded-full

          bg-amber-600

          px-5
          py-2.5

          text-sm
          font-semibold
          text-white

          transition-all
          duration-300

          hover:bg-amber-700
        "
      >
        View Recipe

        <ArrowRight size={16} />
      </Link>
    </div>
  );
}