import Link from "next/link";

import { Button } from "@/components/ui/button";

interface AuthSuccessProps {
  icon: string;
  title: string;
  description: string;
  buttonText: string;
  buttonHref: string;
}

export function AuthSuccess({
  icon,
  title,
  description,
  buttonText,
  buttonHref,
}: AuthSuccessProps) {
  return (
    <div className="text-center">
      <div className="text-6xl mb-6">
        {icon}
      </div>

      <h1 className="text-3xl font-bold mb-4">
        {title}
      </h1>

      <p className="text-muted-foreground mb-8">
        {description}
      </p>

      <Button asChild>
        <Link href={buttonHref}>
          {buttonText}
        </Link>
      </Button>
    </div>
  );
}