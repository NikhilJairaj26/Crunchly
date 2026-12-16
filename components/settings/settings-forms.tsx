"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import type { UserSummary } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import Link from "next/link";
import { ConfirmDialog } from "@/components/ui/confirm";
import { Field, Input } from "@/components/ui/field";
import { api, RequestError } from "@/lib/client/api";
import { authClient } from "@/lib/client/auth-client";
import { cn } from "@/lib/cn";
import { DietPicker, GearPicker } from "./kitchen-picker";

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
  gear: string[];
  diet: string;
};

const SECTIONS = [
  ["profile", "Profile"],
  ["kitchen", "Your kitchen"],
  ["account", "Account"],
  ["appearance", "Appearance"],
  ["privacy", "Privacy"],
  ["danger", "Delete account"],
] as const;

/** One settings card. Sub-parts inside a card are separated by a dashed rule. */
function Section({ id, title, description, children }: { id?: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="post scroll-mt-24 px-5 py-6 sm:px-8 sm:py-7">
      <h2 className="display text-[1.5rem] leading-tight">{title}</h2>
      {description ? <p className="mt-1 max-w-prose text-[0.9375rem] text-ink-2">{description}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Part({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-dashed border-ink/15 pt-6 first:border-0 first:pt-0 [&+&]:mt-6">
      <h3 className="text-[1.05rem] font-semibold">{title}</h3>
      {description ? <p className="mt-0.5 text-sm text-ink-2">{description}</p> : null}
      <div className="mt-4 max-w-md">{children}</div>
    </div>
  );
}

export function SettingsForms({
  me,
  blocked,
  emailEnabled,
}: {
  me: Me;
  blocked: UserSummary[];
  emailEnabled: boolean;
}) {
  const router = useRouter();
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[12rem_1fr] lg:gap-12">
      <nav aria-label="Settings sections" className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-10 lg:mx-0 lg:flex-col lg:px-0">
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="shrink-0 rounded-lg px-3 py-2 text-[0.95rem] text-ink-2 hover:bg-wash hover:text-ink">
            {label}
          </a>
        ))}
      </nav>
      <div className="flex min-w-0 flex-col gap-8">
        <Section id="profile" title="Profile" description="Your name, photo, bio and username.">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name={me.name} username={me.username} image={me.image} size={56} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{me.name}</p>
              <p className="text-sm text-ink-3">@{me.username}</p>
            </div>
            <Link href="/profile/edit" className={buttonClass("outline")}>
              Edit profile
            </Link>
          </div>
        </Section>
        <KitchenForm initialGear={me.gear} initialDiet={me.diet} />
        <Section id="account" title="Account" description="How you sign in.">
          <EmailForm current={me.email} enabled={emailEnabled} />
          {me.hasPassword ? <PasswordForm /> : null}
          <Part title="Log out" description="Signs you out on this device.">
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
          </Part>
        </Section>
        <Appearance />
        <BlockedList initial={blocked} />
        <DeleteAccount emailEnabled={emailEnabled} hasPassword={me.hasPassword} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Kitchen */

function KitchenForm({ initialGear, initialDiet }: { initialGear: string[]; initialDiet: string }) {
  const [gear, setGear] = useState(initialGear);
  const [diet, setDiet] = useState(initialDiet);
  const [pending, setPending] = useState(false);
  const dirty = diet !== initialDiet || gear.length !== initialGear.length || gear.some((g) => !initialGear.includes(g));
  const router = useRouter();

  async function save() {
    setPending(true);
    try {
      await api("/me/kitchen", { method: "PUT", json: { gear, diet } });
      toast("Kitchen saved. Your feed and fridge now match it.");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof RequestError ? e.message : "Couldn't save your kitchen.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Section
      id="kitchen"
      title="Your kitchen"
      description="We only suggest recipes you can actually cook. Leave it all unticked to see everything."
    >
      <div className="flex flex-col gap-7">
        <div>
          <h3 className="mb-3 text-[1.05rem] font-semibold">What you cook with</h3>
          <GearPicker value={gear} onChange={setGear} />
        </div>
        <div>
          <h3 className="mb-3 text-[1.05rem] font-semibold">What you eat</h3>
          <DietPicker value={diet} onChange={setDiet} />
        </div>
        <div>
          <Button onClick={save} pending={pending} disabled={!dirty}>
            Save kitchen
          </Button>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Appearance */

const THEME_KEY = "crunchly.theme";
const themeListeners = new Set<() => void>();
const readTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) ?? "system";
  } catch {
    return "system";
  }
};

function Appearance() {
  const theme = useSyncExternalStore(
    (l) => {
      themeListeners.add(l);
      return () => themeListeners.delete(l);
    },
    readTheme,
    () => "system",
  );

  useEffect(() => {
    const night = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && night.matches));
    apply();
    night.addEventListener("change", apply);
    return () => night.removeEventListener("change", apply);
  }, [theme]);

  function pick(next: string) {
    try {
      if (next === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode: applies for this visit only */
    }
    themeListeners.forEach((l) => l());
  }

  return (
    <Section id="appearance" title="Appearance" description="Saved on this device.">
      <div role="radiogroup" aria-label="Theme" className="grid max-w-md grid-cols-3 gap-3">
        {(
          [
            ["system", "Match my device"],
            ["light", "Light"],
            ["dark", "Dark"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={theme === key}
            onClick={() => pick(key)}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl p-2.5 text-left text-sm font-semibold transition-shadow",
              theme === key ? "shadow-[0_0_0_2px_var(--accent)]" : "shadow-[0_0_0_1px_var(--paper-edge)] hover:shadow-[0_0_0_1px_var(--ink-3)]",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex h-14 w-full items-end gap-1 rounded-lg p-1.5",
                key === "dark" ? "bg-[#241a14]" : key === "light" ? "bg-[#e7d9c3]" : "bg-[linear-gradient(110deg,#e7d9c3_50%,#241a14_50%)]",
              )}
            >
              <span className={cn("h-8 w-6 rounded-[3px]", key === "dark" ? "bg-[#443429]" : "bg-[#fffcf5]")} />
              <span className={cn("h-6 w-6 rounded-[3px]", key === "light" ? "bg-[#fffcf5]" : "bg-[#443429]")} />
            </span>
            {label}
          </button>
        ))}
      </div>
    </Section>
  );
}

function EmailForm({ current, enabled }: { current: string; enabled: boolean }) {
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

  if (!enabled) {
    return (
      <Part title="Email" description={`Signed in as ${current}`}>
        <p className="text-sm text-ink-2">Changing your email needs a confirmation email, which isn&apos;t switched on yet.</p>
      </Part>
    );
  }
  return (
    <Part title="Email" description={`Currently ${current}`}>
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
    </Part>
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
    <Part title="Password" description="Changing it logs you out everywhere else.">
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
    </Part>
  );
}

function BlockedList({ initial }: { initial: UserSummary[] }) {
  const [items, setItems] = useState(initial);
  return (
    <Section id="privacy" title="Privacy" description="People you've blocked can't see your recipes or follow you.">
      {!items.length ? <p className="text-sm text-ink-2">You haven&apos;t blocked anyone.</p> : null}
      <ul className="flex max-w-md flex-col gap-3">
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

function DeleteAccount({ emailEnabled, hasPassword }: { emailEnabled: boolean; hasPassword: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [password, setPassword] = useState("");
  const router = useRouter();
  const byPassword = !emailEnabled && hasPassword;

  return (
    <Section id="danger" title="Delete account" description="Removes your profile, recipes, notes, cooks and saves for good. This can't be undone.">
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete my account
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => {
          setOpen(false);
          setPassword("");
        }}
        title="Delete your account?"
        body={
          emailEnabled ? (
            "We'll email you a link to confirm. Nothing is deleted until you click it."
          ) : byPassword ? (
            <div className="flex flex-col gap-3">
              <span>Everything you&apos;ve posted goes with it. Type your password to confirm.</span>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" aria-label="Password" />
            </div>
          ) : (
            "Everything you've posted goes with it. If it's been a while since you logged in, you'll be asked to log in again first."
          )
        }
        confirmLabel={emailEnabled ? "Email me the link" : "Delete for good"}
        pending={pending}
        onConfirm={async () => {
          if (byPassword && !password) return toast.error("Type your password to confirm.");
          setPending(true);
          const { error } = await authClient.deleteUser(emailEnabled ? { callbackURL: "/" } : byPassword ? { password } : {});
          setPending(false);
          if (error) {
            toast.error(error.message ?? "Couldn't delete your account.");
            return;
          }
          setOpen(false);
          if (emailEnabled) toast("Check your email to confirm");
          else {
            toast("Your account is deleted.");
            router.push("/");
            router.refresh();
          }
        }}
      />
    </Section>
  );
}
