"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { authClient } from "@/lib/client/auth-client";
import { GoogleButton } from "./google-button";

function Divider() {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-ink-3">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function LoginForm({ next, google }: { next: string; google: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [unverified, setUnverified] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(undefined);
    setUnverified(false);
    const { error: err } = await authClient.signIn.email({ email: email.trim(), password, callbackURL: next });
    setPending(false);
    if (err) {
      if (err.status === 403) {
        setUnverified(true);
        setError("Confirm your email first. We just sent you a fresh link.");
      } else setError(err.status === 429 ? "Too many attempts. Wait a minute and try again." : "That email and password don't match.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <>
      <h1 className="display text-4xl">Welcome back</h1>
      <p className="mt-2 text-ink-2">
        New here?{" "}
        <Link href={`/signup${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
      <div className="mt-8">
        {google ? (
          <>
            <GoogleButton next={next} />
            <Divider />
          </>
        ) : null}
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label="Email">
            {(p) => <Input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />}
          </Field>
          <Field label="Password" error={error}>
            {(p) => <Input {...p} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />}
          </Field>
          <Link href="/forgot-password" className="-mt-1 self-end text-sm text-ink-2 underline underline-offset-4 hover:text-ink">
            Forgot password?
          </Link>
          <Button type="submit" size="lg" className="mt-2 w-full justify-center" pending={pending}>
            Log in
          </Button>
          {unverified ? <p className="text-sm text-ink-3">Didn&apos;t get it? Check spam, or try logging in again in a minute.</p> : null}
        </form>
      </div>
    </>
  );
}

export function SignupForm({ next, google }: { next: string; google: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (!form.name.trim()) local.name = "Tell us your name.";
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(form.username)) local.username = "3–24 letters, numbers or underscores.";
    if (form.password.length < 8) local.password = "Use at least 8 characters.";
    setErrors(local);
    if (Object.keys(local).length) return;

    setPending(true);
    const { data, error } = await authClient.signUp.email({
      name: form.name.trim(),
      username: form.username.trim().toLowerCase(),
      email: form.email.trim(),
      password: form.password,
      callbackURL: next,
    });
    setPending(false);
    if (error) {
      const msg = error.message ?? "Couldn't create the account.";
      if (/username/i.test(msg)) setErrors({ username: "That username is taken. Try another." });
      else if (/email/i.test(msg) && /exist/i.test(msg)) setErrors({ email: "There's already an account with this email. Log in instead." });
      else if (error.status === 429) toast.error("Too many sign-ups from here. Try again in a few minutes.");
      else setErrors({ email: msg });
      return;
    }
    // With email confirmation switched off, the account is signed in straight away: set up the kitchen first.
    if (data?.token) {
      router.push(`/welcome?next=${encodeURIComponent(next)}`);
      router.refresh();
      return;
    }
    router.push(`/check-email?email=${encodeURIComponent(form.email.trim())}`);
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <h1 className="display text-4xl">Join CrunchLy</h1>
      <p className="mt-2 text-ink-2">
        Already cooking with us?{" "}
        <Link href="/login" className="font-semibold text-ink underline underline-offset-4">
          Log in
        </Link>
      </p>
      <div className="mt-8">
        {google ? (
          <>
            <GoogleButton next={next} />
            <Divider />
          </>
        ) : null}
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label="Name" error={errors.name}>
            {(p) => <Input {...p} autoComplete="name" value={form.name} onChange={set("name")} maxLength={50} />}
          </Field>
          <Field label="Username" hint="Your profile link: crunchly.app/u/you" error={errors.username}>
            {(p) => <Input {...p} autoComplete="username" autoCapitalize="none" autoCorrect="off" value={form.username} onChange={set("username")} maxLength={24} />}
          </Field>
          <Field label="Email" error={errors.email}>
            {(p) => <Input {...p} type="email" autoComplete="email" value={form.email} onChange={set("email")} />}
          </Field>
          <Field label="Password" hint="At least 8 characters." error={errors.password}>
            {(p) => <Input {...p} type="password" autoComplete="new-password" value={form.password} onChange={set("password")} />}
          </Field>
          <Button type="submit" size="lg" className="mt-2 w-full justify-center" pending={pending}>
            Create account
          </Button>
        </form>
      </div>
    </>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    await authClient.requestPasswordReset({ email: email.trim(), redirectTo: "/reset-password" });
    setPending(false);
    // Same message either way, so this page can't be used to check who has an account.
    setSent(true);
  }

  if (sent) {
    return (
      <>
        <h1 className="display text-4xl">Check your email</h1>
        <p className="mt-3 text-ink-2">If there&apos;s an account for {email}, a reset link is on its way. It works for 30 minutes.</p>
        <Link href="/login" className="mt-8 font-semibold underline underline-offset-4">
          Back to log in
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="display text-4xl">Forgot your password?</h1>
      <p className="mt-2 text-ink-2">Enter your email and we&apos;ll send a link to choose a new one.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
        <Field label="Email">
          {(p) => <Input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />}
        </Field>
        <Button type="submit" size="lg" className="w-full justify-center" pending={pending}>
          Send reset link
        </Button>
      </form>
    </>
  );
}

export function ResetForm({ token, error: linkError }: { token?: string; error?: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  if (!token || linkError) {
    return (
      <>
        <h1 className="display text-4xl">That link has expired</h1>
        <p className="mt-3 text-ink-2">Reset links work once, for 30 minutes. Ask for a new one.</p>
        <Link href="/forgot-password" className="mt-8 font-semibold underline underline-offset-4">
          Send a new link
        </Link>
      </>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    setPending(true);
    const { error: err } = await authClient.resetPassword({ newPassword: password, token });
    setPending(false);
    if (err) return setError("That link has expired. Ask for a new one.");
    toast("Password changed. Log in with the new one.");
    router.push("/login");
  }

  return (
    <>
      <h1 className="display text-4xl">Choose a new password</h1>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
        <Field label="New password" hint="At least 8 characters." error={error}>
          {(p) => <Input {...p} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />}
        </Field>
        <Button type="submit" size="lg" className="w-full justify-center" pending={pending}>
          Save password
        </Button>
      </form>
    </>
  );
}
