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
        rounded-(--kitchen-radius-md)

        border
        border-kitchen-border

        bg-kitchen-surface

        p-8

        shadow-(--kitchen-shadow-sm)

        transition-all
        duration-300
      `,
        hover &&
          `
          hover:-translate-y-0.5
          hover:border-kitchen-border-strong
          hover:shadow-(--kitchen-shadow-lg)
        `,
        className
      )}
    >
      {children}
    </div>
  );
}