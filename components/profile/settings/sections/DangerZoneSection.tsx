"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function DangerZoneTab() {
  const router = useRouter();

  const [password, setPassword] =
    useState("");

  const [confirmText, setConfirmText] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleDelete() {
    if (confirmText !== "DELETE") {
      toast.error(
        'Type "DELETE" to continue'
      );
      return;
    }

    try {
      setLoading(true);

      const response =
        await fetch(
          "/api/profile/delete",
          {
            method: "DELETE",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              password,
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        toast.error(
          data.error ??
            "Failed to delete account"
        );

        setLoading(false);
        return;
      }

      toast.success(
        "Account deleted"
      );

      await signOut({
        redirect: false,
      });

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error(error);

      toast.error(
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-6 border-red-200">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-red-600">
            Danger Zone
          </h2>

          <p className="text-sm text-muted-foreground mt-1">
            Actions in this section are
            permanent and cannot be
            undone.
          </p>
        </div>

        <div
          className="
            rounded-xl
            border
            border-red-200
            p-5
            space-y-5
          "
        >
          <div>
            <h3 className="font-semibold">
              Delete Account
            </h3>

            <p className="text-sm text-muted-foreground mt-1">
              Permanently delete your
              account, recipes,
              comments, likes,
              saved recipes and
              follower data.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <Label>
                Password
              </Label>

              <Input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
              />
            </div>

            <div>
              <Label>
                Type DELETE
              </Label>

              <Input
                value={confirmText}
                onChange={(e) =>
                  setConfirmText(
                    e.target.value
                  )
                }
                placeholder="DELETE"
              />
            </div>
          </div>

          <AlertDialog>
            <AlertDialogTrigger
              asChild
            >
              <Button
                variant="destructive"
              >
                Delete Account
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Are you absolutely sure?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  This action cannot be
                  undone. Your account
                  and all associated
                  content will be
                  permanently deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>
                  Cancel
                </AlertDialogCancel>

                <AlertDialogAction
                  onClick={
                    handleDelete
                  }
                  disabled={
                    loading
                  }
                >
                  {loading
                    ? "Deleting..."
                    : "Delete Forever"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
}