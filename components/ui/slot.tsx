import { cloneElement, isValidElement, type ReactElement } from "react";

import { cn } from "@/lib/cn";

/** Minimal asChild support: merges props and classes onto the single child element. */
export function Slot({ children, className, ...props }: React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }) {
  if (!isValidElement(children)) return null;
  const child = children as ReactElement<{ className?: string }>;
  return cloneElement(child, { ...props, ...child.props, className: cn(className, child.props.className) });
}
