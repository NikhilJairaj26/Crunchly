import {
  Card,
  CardContent,
} from "@/components/ui/card";

interface AuthCardProps {
  children: React.ReactNode;
}

export function AuthCard({
  children,
}: AuthCardProps) {
  return (
    <Card
      className="
        w-full
        max-w-md
        mx-auto
        shadow-sm
        border
        bg-background
      "
    >
      <CardContent className="p-8">
        {children}
      </CardContent>
    </Card>
  );
}