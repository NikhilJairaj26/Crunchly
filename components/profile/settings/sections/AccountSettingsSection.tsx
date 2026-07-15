"use client";

import EmailSettingsTab from "./EmailSettingsSection";
import PasswordSettingsTab from "./PasswordSettingsSection";

type Props = {
  email: string;
  setEmail: (
    value: string
  ) => void;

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

export default function AccountSettingsTab({
  email,
  setEmail,

  currentPassword,
  setCurrentPassword,

  newPassword,
  setNewPassword,

  confirmPassword,
  setConfirmPassword,
}: Props) {
  return (
    <div className="space-y-6">
      <EmailSettingsTab
        email={email}
        setEmail={setEmail}
      />

      <PasswordSettingsTab
        currentPassword={
          currentPassword
        }
        setCurrentPassword={
          setCurrentPassword
        }
        newPassword={
          newPassword
        }
        setNewPassword={
          setNewPassword
        }
        confirmPassword={
          confirmPassword
        }
        setConfirmPassword={
          setConfirmPassword
        }
      />
    </div>
  );
}