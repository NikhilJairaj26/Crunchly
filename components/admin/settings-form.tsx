"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { adminApi, RequestError } from "@/lib/client/api";
import type { SiteSettings } from "@/lib/services/settings";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setErrors({});
    try {
      await adminApi("/settings", { method: "PUT", json: s });
      toast("Saved");
      router.refresh();
    } catch (err) {
      setErrors(err instanceof RequestError ? (err.fields ?? {}) : {});
      toast.error(err instanceof RequestError ? err.message : "Couldn't save. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={save} className="flex max-w-xl flex-col gap-7">
      <Field label="Notice across the top of the site" hint="Leave it empty for no notice. People can still use everything." error={errors.notice}>
        {(field) => <Input {...field} value={s.notice ?? ""} onChange={(e) => setS({ ...s, notice: e.target.value })} maxLength={200} placeholder="We're moving kitchens on Sunday night. Back by breakfast." />}
      </Field>
      <Switch label="New sign-ups" hint="Off means nobody new can make an account. Everyone else carries on." on={s.signupsOpen} onChange={(signupsOpen) => setS({ ...s, signupsOpen })} />
      <Switch label="AI features" hint="The recipe writer, speaking a recipe, and the fridge photo scan." on={s.aiEnabled} onChange={(aiEnabled) => setS({ ...s, aiEnabled })} />
      <Field label="Oldest app version that still works" hint="Phones with an older app see an update screen and nothing else." error={errors.minAppVersion}>
        {(field) => <Input {...field} value={s.minAppVersion} onChange={(e) => setS({ ...s, minAppVersion: e.target.value.trim() })} className="max-w-40" inputMode="decimal" />}
      </Field>
      <div>
        <Button type="submit" pending={pending}>
          Save settings
        </Button>
      </div>
    </form>
  );
}

function Switch({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6">
      <span>
        <span className="block font-bold">{label}</span>
        <span className="text-sm text-ink-2">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-wash-2 transition-colors peer-checked:bg-basil peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-counter after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}
