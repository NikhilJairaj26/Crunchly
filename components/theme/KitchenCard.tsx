import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
};

export default function KitchenCard({
  children,
  className,
  hover = false,
}: Props) {
  return (
    <div
      className={cn(
        `
        rounded-[var(--kitchen-radius-md)]

        border
        border-kitchen-border

        bg-kitchen-surface

        p-8

        shadow-[var(--kitchen-shadow-sm)]

        transition-all
        duration-300
      `,
        hover &&
          `
          hover:-translate-y-[2px]
          hover:border-kitchen-border-strong
          hover:shadow-[var(--kitchen-shadow-lg)]
        `,
        className
      )}
    >
      {children}
    </div>
  );
}