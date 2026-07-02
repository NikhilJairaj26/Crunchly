import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function PageSection({
  children,
  className,
}: Props) {
  return (
    <section
      className={cn(
        `
        flex
        flex-col
        gap-8
        mb-10
      `,
        className
      )}
    >
      {children}
    </section>
  );
}