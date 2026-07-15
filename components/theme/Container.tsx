import { cn } from "@/lib/utils";

type ContainerWidth =
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "full";

type Props = {
  children: React.ReactNode;
  className?: string;
  width?: ContainerWidth;
};

const widths: Record<ContainerWidth, string> = {
  sm: "max-w-2xl",
  md: "max-w-3xl",
  lg: "max-w-5xl",
  xl: "max-w-7xl",
  "2xl": "max-w-screen-2xl",
  full: "max-w-full",
};

export default function Container({
  children,
  className,
  width = "xl",
}: Props) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        widths[width],
        className
      )}
    >
      {children}
    </div>
  );
}