interface AuthHeaderProps {
  title: string;
  description: string;
}

export function AuthHeader({
  title,
  description,
}: AuthHeaderProps) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold">
        {title}
      </h1>

      <p className="mt-2 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}