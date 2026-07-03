import Link from "next/link";

type Props = {
  title: string;
  slug: string;
};

export default function RecipeTitleCover({
  title,
  slug,
}: Props) {
  return (
    <Link
      href={`/recipes/${slug}`}
      className="
        relative

        flex

        h-72

        flex-col

        justify-between

        overflow-hidden

        bg-linear-to-br
        
        from-[#fff8ed]

        via-[#fffdf9]

        to-[#f9efe1]

        p-8
      "
    >
      <div
        className="
          text-xs

          uppercase

          tracking-[0.35em]

          text-amber-700
        "
      >
        Today's Special
      </div>

      <div>

        <h2
          className="
            text-4xl

            font-black

            uppercase

            leading-tight

            text-stone-900
          "
        >
          {title}
        </h2>

      </div>

      <div
        className="
          flex

          items-center

          justify-between

          text-sm

          tracking-[0.2em]

          uppercase

          text-stone-500
        "
      >
        <span>CrunchLy</span>

        <span>Kitchen</span>
      </div>

      <div
        className="
          absolute

          inset-0

          opacity-20
        "
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d="M0 20 H100"
            stroke="#d97706"
            strokeWidth="0.5"
          />

          <path
            d="M0 80 H100"
            stroke="#d97706"
            strokeWidth="0.5"
          />
        </svg>
      </div>
    </Link>
  );
}