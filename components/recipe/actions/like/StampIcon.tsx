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
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Outer seal ring */}
      <circle cx="12" cy="9.5" r="7.5" />

      {/* Inner dashed ring */}
      <circle
        cx="12"
        cy="9.5"
        r="5.2"
        strokeWidth={1}
        strokeDasharray="1.3 2"
      />

      {/* Wheat stem */}
      <path d="M12 5.2v9" />

      {/* Wheat grains */}
      <path d="M12 6.4c-.9-.2-1.6-.9-1.6-1.7" />
      <path d="M12 6.4c.9-.2 1.6-.9 1.6-1.7" />
      <path d="M12 8.4c-.9-.2-1.6-.9-1.6-1.7" />
      <path d="M12 8.4c.9-.2 1.6-.9 1.6-1.7" />
      <path d="M12 10.4c-.9-.2-1.6-.9-1.6-1.7" />
      <path d="M12 10.4c.9-.2 1.6-.9 1.6-1.7" />

      {/* Ribbon tails */}
      <path d="M9.3 16.6 8 21.5l4-1.7 4 1.7-1.3-4.9" />
    </svg>
  );
}