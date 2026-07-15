"use client";

import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  currentPassword: string;
  setCurrentPassword: (
    value: string
  ) => void;

  newPassword: string;
  setNewPassword: (
    value: string
  ) => void;

  confirmPassword: string;
  setConfirmPassword: (
    value: string
  ) => void;
};

export default function PasswordSettingsTab({
  currentPassword,
  setCurrentPassword,

  newPassword,
  setNewPassword,

  confirmPassword,
  setConfirmPassword,
}: Props) {
  return (
    <Card className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold">
          Password
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          Update your account password.
        </p>
      </div>

      <div className="space-y-2">
        <Label>
          Current Password
        </Label>

        <Input
          type="password"
          value={currentPassword}
          onChange={(e) =>
            setCurrentPassword(
              e.target.value
            )
          }
        />
      </div>

      <div className="space-y-2">
        <Label>
          New Password
        </Label>

        <Input
          type="password"
          value={newPassword}
          onChange={(e) =>
            setNewPassword(
              e.target.value
            )
          }
        />
      </div>

      <div className="space-y-2">
        <Label>
          Confirm Password
        </Label>

        <Input
          type="password"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(
              e.target.value
            )
          }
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
        Passwords should be at least
        8 characters long.
      </div>
    </Card>
  );
}