type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function DashboardGlass({
  children,
  className = "",
}: Props) {
  return (
    <div
      className={`
        relative

        overflow-hidden

        rounded-[var(--kitchen-radius-lg)]

        border

        bg-[var(--kitchen-surface)]

        border-[var(--kitchen-border)]

        shadow-[var(--kitchen-shadow-md)]

        transition-all
        duration-300

        ${className}
      `}
    >
      {/* Soft top highlight */}
      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-px

          bg-white/90
        "
      />

      {/* Warm ambient reflection */}
      <div
        className="
          pointer-events-none

          absolute

          -right-32
          -top-32

          h-72
          w-72

          rounded-full

          bg-[var(--kitchen-primary-soft)]

          opacity-60

          blur-3xl
        "
      />

      {/* Paper grain */}
      <div
        className="
          pointer-events-none

          absolute

          inset-0

          opacity-[0.025]

          [background-image:radial-gradient(#7c7368_0.8px,transparent_0.8px)]

          [background-size:22px_22px]
        "
      />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}