import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

export default function Button({
  children,
  className = "",
}: Props) {
  return (
    <button
      className={`
        bg-amber-600
        hover:bg-amber-700
        text-white
        px-5
        py-2
        rounded-full
        font-medium
        transition
        ${className}
      `}
    >
      {children}
    </button>
  );
}