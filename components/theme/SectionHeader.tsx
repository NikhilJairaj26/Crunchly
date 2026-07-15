import { cn } from "@/lib/utils";

type Props = {
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
};

export default function SectionHeader({
  title,
  description,
  className,
}: Props) {
  return (
    <div
      className={cn(
        `
        flex
        flex-col

        gap-2
        `,
        className
      )}
    >
      <h2
        className="
          text-2xl
          font-bold
          tracking-tight
          text-kitchen-text
        "
      >
        {title}
      </h2>

      {description && (
        <p
          className="
            text-sm
            leading-relaxed
            text-kitchen-text-muted
          "
        >
          {description}
        </p>
      )}
    </div>
  );
}