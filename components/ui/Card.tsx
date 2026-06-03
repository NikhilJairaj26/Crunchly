import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

export default function Card({
  children,
  className = "",
}: Props) {
  return (
    <div
      className={`
        bg-white
        border
        border-gray-100
        rounded-3xl
        shadow-sm
        ${className}
      `}
    >
      {children}
    </div>
  );
}