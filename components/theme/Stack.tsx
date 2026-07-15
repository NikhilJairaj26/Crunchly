import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function Stack({
  children,
  className,
}: Props) {
  return (
    <div
      className={cn(
        `
        flex
        flex-col

        gap-8
        `,
        className
      )}
    >
      {children}
    </div>
  );
}