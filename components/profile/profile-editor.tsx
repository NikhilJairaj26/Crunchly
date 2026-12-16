"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, LinkSimple, MapPin } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { ImagePicker } from "@/components/editor/image-picker";
import { api, RequestError } from "@/lib/client/api";
import { authClient } from "@/lib/client/auth-client";
import { gearLabel } from "@/lib/kitchen";

type Me = {
  name: string;
  username: string;
  image: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  gear: string[];
};

function host(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * Edit what people see on your page, with the page header previewed live beside the form.
 * Account things (email, password, kitchen, theme) live in Settings.
 */
export function ProfileEditor({ me, uploadsEnabled }: { me: Me; uploadsEnabled: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: me.name, bio: me.bio ?? "", location: me.location ?? "", website: me.website ?? "", image: me.image });
  const [username, setUsername] = useState(me.username);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  const nextUsername = username.trim().toLowerCase();
  const usernameChanged = nextUsername !== me.username;
  const dirty =
    usernameChanged ||
    form.name !== me.name ||
    form.bio !== (me.bio ?? "") ||
    form.location !== (me.location ?? "") ||
    form.website !== (me.website ?? "") ||
    form.image !== me.image;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setErrors({});
    try {
      if (usernameChanged) {
        if (!/^[a-z0-9_]{3,24}$/.test(nextUsername)) {
          setErrors({ username: "3–24 letters, numbers or underscores." });
          return;
        }
        const { error } = await authClient.updateUser({ username: nextUsername });
        if (error) {
          setErrors({ username: error.message ?? "That username isn't available." });
          return;
        }
      }
      await api("/me", { method: "PATCH", json: form });
      toast("Profile saved");
      router.push(`/u/${usernameChanged ? nextUsername : me.username}`);
      router.refresh();
    } catch (err) {
      if (err instanceof RequestError) {
        setErrors(err.fields ?? {});
        toast.error(err.message);
      } else toast.error("Couldn't save. Check your connection.");
    } finally {
      setPending(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={save} className="mx-auto max-w-5xl">
      <Link href={`/u/${me.username}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
        <ArrowLeft size={16} /> Back to your profile
      </Link>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[2.5rem] leading-none">Edit profile</h1>
          <p className="mt-2 text-ink-2">This is what people see when they tap your name.</p>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem] lg:gap-12">
        <div className="post flex flex-col gap-6 px-5 py-6 sm:px-8 sm:py-7" style={{ "--tilt": "0deg" } as React.CSSProperties}>
          <div className="flex items-center gap-5">
            {uploadsEnabled ? (
              <ImagePicker value={null} onChange={(url) => setForm((f) => ({ ...f, image: url }))} kind="avatar" label="Change photo" className="size-24 rounded-full">
                <Avatar name={form.name || me.name} username={nextUsername} image={form.image} size={96} />
              </ImagePicker>
            ) : (
              <Avatar name={form.name || me.name} username={nextUsername} image={form.image} size={96} />
            )}
            <div className="text-sm text-ink-2">
              {uploadsEnabled ? (
                <>
                  <p className="font-semibold text-ink">Profile photo</p>
                  <p>Tap the photo to change it.</p>
                  {form.image ? (
                    <button type="button" className="mt-1 font-semibold text-ink-2 underline underline-offset-4" onClick={() => setForm((f) => ({ ...f, image: null }))}>
                      Remove photo
                    </button>
                  ) : null}
                </>
              ) : (
                <p>Photo uploads aren&apos;t switched on yet, so your initials are used.</p>
              )}
            </div>
          </div>

          <Field label="Name" error={errors.name}>
            {(p) => <Input {...p} value={form.name} onChange={set("name")} maxLength={50} required />}
          </Field>

          <Field label="Username" hint="Your profile link. Old links stop working if you change it." error={errors.username}>
            {(p) => (
              <div className="flex items-center rounded-[var(--radius-field)] border border-line bg-paper focus-within:border-accent-text focus-within:ring-2 focus-within:ring-accent/35">
                <span className="pl-3.5 text-[0.9375rem] text-ink-3">crunchly…/u/</span>
                <input
                  {...p}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={24}
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="h-11 min-w-0 flex-1 bg-transparent pr-3.5 text-[0.9375rem] outline-none"
                />
              </div>
            )}
          </Field>

          <Field label="Bio" hint="What do you cook most? Where?" error={errors.bio}>
            {(p) => <Textarea {...p} value={form.bio} onChange={set("bio")} maxLength={300} rows={3} placeholder="Hostel cook. Mostly eggs, rice and whatever Amma sends." />}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Location" error={errors.location}>
              {(p) => <Input {...p} value={form.location} onChange={set("location")} maxLength={60} placeholder="Kochi" />}
            </Field>
            <Field label="Website or Instagram" error={errors.website}>
              {(p) => <Input {...p} type="url" value={form.website} onChange={set("website")} placeholder="https://" maxLength={200} />}
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-dashed border-ink/15 pt-5">
            <Button type="submit" size="lg" pending={pending} disabled={!dirty}>
              Save profile
            </Button>
            <Link href={`/u/${me.username}`} className={buttonClass("ghost", "lg")}>
              Cancel
            </Link>
          </div>
        </div>

        <aside className="lg:sticky lg:top-10" aria-label="Preview">
          <p className="mb-3 text-sm font-semibold text-ink-2">Preview</p>
          <div className="post px-5 pt-5 pb-6" style={{ "--tilt": "1deg" } as React.CSSProperties}>
            <Avatar name={form.name || me.name} username={nextUsername} image={form.image} size={64} />
            <p className="display mt-3 text-[1.6rem] leading-none">{form.name || "Your name"}</p>
            <p className="mt-1 text-sm text-ink-3">@{nextUsername || "username"}</p>
            {form.bio ? <p className="mt-3 text-[0.95rem] leading-relaxed whitespace-pre-line">{form.bio}</p> : <p className="font-hand mt-3 text-ink-3">Your bio shows here.</p>}
            {form.location || form.website ? (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
                {form.location ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={15} /> {form.location}
                  </span>
                ) : null}
                {form.website ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-basil">
                    <LinkSimple size={15} /> {host(form.website)}
                  </span>
                ) : null}
              </div>
            ) : null}
            {me.gear.length ? (
              <p className="mt-3 text-sm text-ink-2">
                <span className="font-semibold text-ink">Cooks with</span> {me.gear.map(gearLabel).join(", ").toLowerCase()}
              </p>
            ) : null}
          </div>
          <p className="mt-4 text-sm text-ink-2">
            Kitchen, email, password and theme are in{" "}
            <Link href="/settings" className="font-semibold underline underline-offset-4">
              Settings
            </Link>
            .
          </p>
        </aside>
      </div>
    </form>
  );
}
