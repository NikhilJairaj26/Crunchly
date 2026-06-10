"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthSuccess } from "@/components/auth/AuthSuccess";
import { ResendVerificationButton } from "@/components/auth/ResendVerificationButton";

import { Button } from "@/components/ui/button";

export default function VerifyEmailContent() {
  const searchParams =
    useSearchParams();

  const token =
    searchParams.get("token");

  const [status, setStatus] =
    useState<
      "loading" | "success" | "error"
    >("loading");

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    async function verify() {
      try {
        const response = await fetch(
          "/api/auth/verify-email",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              token,
            }),
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          setStatus("error");
          return;
        }

        setMessage(
          data.message ?? ""
        );

        setStatus("success");
      } catch {
        setStatus("error");
      }
    }

    if (token) {
      verify();
    }
  }, [token]);

  if (!token) {
    return (
      <AuthCard>
        <div className="text-center">
          <div className="text-6xl mb-6">
            ⚠️
          </div>

          <h1 className="text-3xl font-bold mb-4">
            Verification Failed
          </h1>

          <p className="text-muted-foreground mb-8">
            Invalid verification link.
          </p>

          <Button asChild>
            <Link href="/register">
              Back To Register
            </Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  if (status === "loading") {
    return (
      <AuthCard>
        <div className="text-center">
          <div className="text-6xl mb-6">
            🍜
          </div>

          <h1 className="text-3xl font-bold mb-4">
            Verifying Email
          </h1>

          <p className="text-muted-foreground">
            We&apos;re confirming your
            email address...
          </p>
        </div>
      </AuthCard>
    );
  }

  if (status === "success") {
    const isEmailChange =
      message ===
      "Email updated successfully";

    return (
      <AuthCard>
        <AuthSuccess
          icon="✅"
          title={
            isEmailChange
              ? "Email Updated"
              : "Email Verified"
          }
          description={
            isEmailChange
              ? "Your new email address has been verified successfully."
              : "Welcome to CrunchLy. Your account is now active and ready to use."
          }
          buttonText="Go To Login"
          buttonHref="/login"
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <div className="text-center">
        <div className="text-6xl mb-6">
          ⚠️
        </div>

        <h1 className="text-3xl font-bold mb-4">
          Verification Failed
        </h1>

        <p className="text-muted-foreground mb-6">
          This verification link may
          have expired or already been
          used.
        </p>

        <div className="flex flex-col gap-3 mb-4">
          <Button asChild>
            <Link href="/register">
              Back To Register
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
          >
            <Link href="/login">
              Back To Login
            </Link>
          </Button>
        </div>

        {searchParams.get("email") && (
          <ResendVerificationButton
            email={
              searchParams.get(
                "email"
              ) || ""
            }
          />
        )}
      </div>
    </AuthCard>
  );
}