export function AuthDivider() {
  return (
    <div className="relative my-8">
      <div className="border-t" />

      <span
        className="
          absolute
          left-1/2
          -translate-x-1/2
          -top-3
          bg-background
          px-3
          text-sm
          text-muted-foreground
        "
      >
        OR
      </span>
    </div>
  );
}