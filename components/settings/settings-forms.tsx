"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import type { UserSummary } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Field, Input, Textarea } from "@/components/ui/field";
import { ImagePicker } from "@/components/editor/image-picker";
import { api, RequestError } from "@/lib/client/api";
import { authClient } from "@/lib/client/auth-client";

type Me = {
  id: string;
  name: string;
  username: string;
  email: string;
  image: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  hasPassword: boolean;
};

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-b border-line py-10 first:pt-0 md:grid-cols-[14rem_1fr]">
      <div>
        <h2 className="display text-xl">{title}</h2>
        {description ? <p className="mt-1 text-sm text-ink-3">{description}</p> : null}
      </div>
      <div className="max-w-lg">{children}</div>
    </section>
  );
}

export function SettingsForms({ me, blocked }: { me: Me; blocked: UserSummary[] }) {
  const router = useRouter();
  return (
    <div>
      <ProfileForm me={me} onSaved={() => router.refresh()} />
      <UsernameForm current={me.username} onSaved={() => router.refresh()} />
      <EmailForm current={me.email} />
      {me.hasPassword ? <PasswordForm /> : null}
      <BlockedList initial={blocked} />
      <Section title="Session">
        <Button
          variant="outline"
          onClick={async () => {
            await authClient.signOut();
            router.push("/");
            router.refresh();
          }}
        >
          Log out
        </Button>
      </Section>
      <DeleteAccount />
    </div>
  );
}

function ProfileForm({ me, onSaved }: { me: Me; onSaved: () => void }) {
  const [form, setForm] = useState({ name: me.name, bio: me.bio ?? "", location: me.location ?? "", website: me.website ?? "", image: me.image });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setErrors({});
    try {
      await api("/me", { method: "PATCH", json: form });
      toast("Profile saved");
      onSaved();
    } catch (err) {
      if (err instanceof RequestError) {
        setErrors(err.fields ?? {});
        toast.error(err.message);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Section title="Profile" description="This is what people see on your page.">
      <form onSubmit={save} className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <ImagePicker value={null} onChange={(url) => setForm((f) => ({ ...f, image: url }))} kind="avatar" label="Change photo" className="size-20 rounded-full">
            <Avatar name={form.name} username={me.username} image={form.image} size={80} />
          </ImagePicker>
          <div className="text-sm text-ink-3">
            Tap the photo to change it.
            {form.image ? (
              <button type="button" className="ml-2 font-semibold text-ink-2 underline" onClick={() => setForm((f) => ({ ...f, image: null }))}>
                Remove
              </button>
            ) : null}
          </div>
        </div>
        <Field label="Name" error={errors.name}>
          {(p) => <Input {...p} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={50} required />}
        </Field>
        <Field label="Bio" hint="What do you cook most?" error={errors.bio}>
          {(p) => <Textarea {...p} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} maxLength={300} rows={3} />}
        </Field>
        <Field label="Location" error={errors.location}>
          {(p) => <Input {...p} value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} maxLength={60} placeholder="Kochi" />}
        </Field>
        <Field label="Website" error={errors.website}>
          {(p) => <Input {...p} type="url" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} placeholder="https://" maxLength={200} />}
        </Field>
        <div>
          <Button type="submit" pending={pending}>
            Save profile
          </Button>
        </div>
      </form>
    </Section>
  );
}

function UsernameForm({ current, onSaved }: { current: string; onSaved: () => void }) {
  const [value, setValue] = useState(current);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const next = value.trim().toLowerCase();
    if (next === current) return;
    setPending(true);
    setError(undefined);
    const { error: err } = await authClient.updateUser({ username: next });
    setPending(false);
    if (err) {
      setError(err.message ?? "That username isn't available.");
      return;
    }
    toast("Username changed");
    onSaved();
  }

  return (
    <Section title="Username" description="Your profile link. Old links stop working when you change it.">
      <form onSubmit={save} className="flex flex-col gap-4">
        <Field label="Username" hint="3–24 letters, numbers or underscores." error={error}>
          {(p) => <Input {...p} value={value} onChange={(e) => setValue(e.target.value)} maxLength={24} autoCapitalize="none" autoCorrect="off" />}
        </Field>
        <div>
          <Button type="submit" pending={pending} disabled={value.trim().toLowerCase() === current}>
            Change username
          </Button>
        </div>
      </form>
    </Section>
  );
}

function EmailForm({ current }: { current: string }) {
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(undefined);
    const { error: err } = await authClient.changeEmail({ newEmail: value.trim(), callbackURL: "/settings" });
    setPending(false);
    if (err) return setError(err.message ?? "Couldn't change the email.");
    toast("Check your new inbox to confirm the change");
    setValue("");
  }

  return (
    <Section title="Email" description={`Currently ${current}`}>
      <form onSubmit={save} className="flex flex-col gap-4">
        <Field label="New email" error={error}>
          {(p) => <Input {...p} type="email" value={value} onChange={(e) => setValue(e.target.value)} required autoComplete="email" />}
        </Field>
        <div>
          <Button type="submit" pending={pending} disabled={!value}>
            Send confirmation
          </Button>
        </div>
      </form>
    </Section>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(undefined);
    const { error: err } = await authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true });
    setPending(false);
    if (err) return setError(err.message ?? "Couldn't change the password.");
    toast("Password changed. Other devices were logged out.");
    setCurrent("");
    setNext("");
  }

  return (
    <Section title="Password" description="Changing it logs you out everywhere else.">
      <form onSubmit={save} className="flex flex-col gap-4">
        <Field label="Current password">
          {(p) => <Input {...p} type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />}
        </Field>
        <Field label="New password" hint="At least 8 characters." error={error}>
          {(p) => <Input {...p} type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" minLength={8} required />}
        </Field>
        <div>
          <Button type="submit" pending={pending}>
            Change password
          </Button>
        </div>
      </form>
    </Section>
  );
}

function BlockedList({ initial }: { initial: UserSummary[] }) {
  const [items, setItems] = useState(initial);
  if (!items.length) return null;
  return (
    <Section title="Blocked" description="They can't see your recipes or follow you.">
      <ul className="flex flex-col gap-3">
        {items.map((u) => (
          <li key={u.id} className="flex items-center gap-3">
            <Avatar name={u.name} username={u.username} image={u.image} size={36} />
            <span className="flex-1 truncate">
              {u.name} <span className="text-ink-3">@{u.username}</span>
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await api(`/users/${u.username}/block`, { method: "DELETE" });
                setItems((xs) => xs.filter((x) => x.id !== u.id));
              }}
            >
              Unblock
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  return (
    <Section title="Delete account" description="Removes your profile, recipes, comments and saves for good.">
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete my account
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete your account?"
        body="We'll email you a link to confirm. Nothing is deleted until you click it."
        confirmLabel="Email me the link"
        pending={pending}
        onConfirm={async () => {
          setPending(true);
          const { error } = await authClient.deleteUser({ callbackURL: "/" });
          setPending(false);
          setOpen(false);
          if (error) toast.error(error.message ?? "Couldn't start account deletion.");
          else toast("Check your email to confirm");
        }}
      />
    </Section>
  );
}
