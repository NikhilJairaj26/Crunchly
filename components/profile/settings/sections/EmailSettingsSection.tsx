"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  email: string;
  setEmail: (
    value: string
  ) => void;
};

export default function EmailSettingsTab({
  email,
  setEmail,
}: Props) {
  return (
    <Card className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold">
          Email Settings
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          Change your email address.
          A verification email will be
          sent before the change takes
          effect.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">
          Email Address
        </Label>

        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) =>
            setEmail(
              e.target.value
            )
          }
          placeholder="you@example.com"
        />
      </div>

      <div
        className="
          rounded-lg
          border
          bg-muted/50
          p-4
          text-sm
          text-muted-foreground
        "
      >
        Email changes require
        verification. Your current email
        will remain active until the new
        email address is verified.
      </div>
    </Card>
  );
}