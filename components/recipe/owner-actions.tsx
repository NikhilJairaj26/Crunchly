"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PencilSimple, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button, buttonClass } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm";
import { api, RequestError } from "@/lib/client/api";

export function OwnerActions({ recipeId, slug, username }: { recipeId: string; slug: string; username: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function remove() {
    setPending(true);
    try {
      await api(`/recipes/${recipeId}`, { method: "DELETE" });
      toast("Recipe deleted");
      router.replace(`/u/${username}`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "Couldn't delete the recipe.");
      setPending(false);
    }
  }

  return (
    <div className="flex gap-2">
      <Link href={`/r/${slug}/edit`} className={buttonClass("outline", "md")}>
        <PencilSimple size={18} />
        Edit
      </Link>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        <Trash size={18} />
        Delete
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete this recipe?"
        body="Its comments, likes and saves go with it. This can't be undone."
        confirmLabel="Delete recipe"
        pending={pending}
        onConfirm={remove}
      />
    </div>
  );
}
