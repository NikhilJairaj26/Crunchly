import { Comment } from "./types";

type Props = {
  comment: Comment;
};

export default function CommentItem({
  comment,
}: Props) {
  const initials = comment.user.username
    .slice(0, 2)
    .toUpperCase();

  const postedAt = new Date(
    comment.createdAt
  ).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  return (
    <div
      className="
        flex
        gap-3

        border-b
        border-kitchen-border/50

        py-3

        last:border-b-0
      "
    >
      <div
        className="
          flex
          h-8
          w-8
          shrink-0

          items-center
          justify-center

          overflow-hidden

          rounded-full

          bg-kitchen-primary-soft

          text-xs
          font-semibold

          text-kitchen-primary
        "
      >
        {initials}
      </div>

      <div className="min-w-0 flex-1">
        <div
          className="
            flex
            items-baseline
            gap-2
          "
        >
          <span
            className="
              text-sm
              font-semibold

              text-kitchen-text
            "
          >
            {comment.user.username}
          </span>

          <span
            className="
              text-xs

              text-kitchen-text-muted
            "
          >
            {postedAt}
          </span>
        </div>

        <p
          className="
            mt-0.5

            text-sm

            text-kitchen-text
          "
        >
          {comment.content}
        </p>
      </div>
    </div>
  );
}