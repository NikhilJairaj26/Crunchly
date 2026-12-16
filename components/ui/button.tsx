import { Slot } from "./slot";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_1px_2px_var(--paper-edge)] hover:brightness-105 active:brightness-95",
  secondary: "bg-wash text-ink hover:bg-wash-2",
  ghost: "text-ink-2 hover:bg-wash hover:text-ink",
  outline: "border border-ink/15 bg-paper text-ink hover:border-ink/30",
  danger: "bg-beet text-paper hover:brightness-110",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3.5 text-sm gap-1.5",
  md: "h-10 px-5 text-[0.9375rem] gap-2",
  lg: "h-12 px-6 text-base gap-2",
  icon: "size-10 justify-center",
};

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
  pending?: boolean;
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex shrink-0 items-center rounded-[10px] font-semibold whitespace-nowrap transition-[background-color,filter,color,transform] duration-150 select-none disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({ variant, size, asChild, pending, className, children, disabled, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={buttonClass(variant, size, className)} disabled={disabled || pending} aria-busy={pending || undefined} {...props}>
      {pending ? <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden /> : null}
      {children}
    </Comp>
  );
}
