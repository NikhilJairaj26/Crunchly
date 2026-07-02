import {
  Clock3,
} from "lucide-react";

type Props = {
  createdAt: Date;
};

export default function RecipeMeta({
  createdAt,
}: Props) {
  const date = new Intl.DateTimeFormat(
    "en",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  ).format(createdAt);

  return (
    <div
      className="
        flex
        items-center
        gap-2

        text-sm
        text-stone-500

        whitespace-nowrap
      "
    >
      <Clock3
        size={15}
        strokeWidth={2}
      />

      <span>{date}</span>
    </div>
  );
}