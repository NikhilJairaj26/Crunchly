import type { ReactNode } from "react";

import Glass from "./Glass";

type Props = {
  children: ReactNode;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>;

export default function Panel({
  children,
  className = "",
  ...props
}: Props) {
  return (
    <Glass
      className={`
        px-8
        py-8

        md:px-10
        md:py-10

        transition-all
        duration-300

        ${className}
      `}
      {...props}
    >
      {children}
    </Glass>
  );
}