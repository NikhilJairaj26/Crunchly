import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

export default function CommentIcon({
  className,
  ...props
}: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Note card body */}
      <path d="M4.5 6A1.5 1.5 0 0 1 6 4.5h8.5L18.5 8.5V17a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 17V6Z" />

      {/* Folded corner crease */}
      <path d="M14.5 4.5v3a1 1 0 0 0 1 1h3" />

      {/* Written lines */}
      <path d="M8 11.5h6" />
      <path d="M8 14h4" />

      {/* Speech tail */}
      <path d="M8.5 18.5 7 21l3-1.5" />
    </svg>
  );
}