"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Camera, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";

import { uploadImage, RequestError } from "@/lib/client/api";
import { cn } from "@/lib/cn";

type Props = {
  value: string | null;
  onChange: (url: string | null) => void;
  kind: "cover" | "step" | "avatar";
  label: string;
  className?: string;
  children?: React.ReactNode;
};

export function ImagePicker({ value, onChange, kind, label, className, children }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadImage(file, kind));
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "Upload failed. Try a different image.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {value ? (
        <>
          <Image src={value} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button type="button" onClick={() => input.current?.click()} className="rounded-full bg-paper/90 px-3 py-1.5 text-sm font-semibold backdrop-blur">
              Replace
            </button>
            <button type="button" onClick={() => onChange(null)} className="rounded-full bg-paper/90 p-2 backdrop-blur" aria-label="Remove image">
              <Trash size={16} />
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-2 hover:text-ink"
        >
          {children ?? (
            <>
              <Camera size={28} />
              <span className="text-sm font-semibold">{busy ? "Uploading…" : label}</span>
            </>
          )}
        </button>
      )}
      {busy && value ? <div className="absolute inset-0 animate-pulse bg-paper/50" /> : null}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" className="sr-only" tabIndex={-1} aria-label={label} onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
