"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";

interface PasswordInputProps {
  label?: string;

  value: string;

  onChange: (
    e: React.ChangeEvent<HTMLInputElement>
  ) => void;

  placeholder?: string;

  required?: boolean;

  className?: string;
}

export function PasswordInput({
  value,
  onChange,
  placeholder = "Password",
  required = false,
  className = "",
}: PasswordInputProps) {
  const [showPassword, setShowPassword] =
    useState(false);

  return (
    <div className="relative">
      <Input
        type={
          showPassword
            ? "text"
            : "password"
        }
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`pr-16 ${className}`}
      />

      <button
        type="button"
        onClick={() =>
          setShowPassword(
            !showPassword
          )
        }
        className="
          absolute
          right-3
          top-1/2
          -translate-y-1/2
          text-sm
          text-muted-foreground
          hover:text-foreground
          transition-colors
        "
      >
        {showPassword
          ? "Hide"
          : "Show"}
      </button>
    </div>
  );
}