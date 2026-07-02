import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

export default function StampIcon({
  className,
  ...props
}: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Handle */}
      <path d="M9 6a3 3 0 0 1 6 0v1H9V6Z" />

      {/* Neck */}
      <path d="M12 7v3" />

      {/* Body */}
      <path d="M8 10h8l2 4H6l2-4Z" />

      {/* Base */}
      <path d="M5 18h14" />

      {/* Stamp edge */}
      <path d="M7 15h10" />
    </svg>
  );
}