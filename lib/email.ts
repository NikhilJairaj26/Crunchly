import "server-only";
import { Resend } from "resend";

import { env } from "./env";

const resend = env.resendKey ? new Resend(env.resendKey) : null;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function layout(heading: string, body: string, action: { label: string; url: string }) {
  return `<!doctype html>
<html><body style="margin:0;background:#f4efe6;font-family:Georgia,'Times New Roman',serif;color:#1c1a17">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:480px;background:#fffdf8;border:1px solid #e3d9c8;padding:40px">
        <tr><td>
          <p style="margin:0 0 32px;font-size:22px;font-weight:700;letter-spacing:-0.02em">CrunchLy</p>
          <h1 style="margin:0 0 16px;font-size:26px;font-weight:600;line-height:1.2">${escapeHtml(heading)}</h1>
          <p style="margin:0 0 28px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#4a443c">${body}</p>
          <a href="${escapeHtml(action.url)}" style="display:inline-block;background:#1c1a17;color:#fffdf8;padding:14px 22px;font-family:Helvetica,Arial,sans-serif;font-size:14px;font-weight:600;text-decoration:none">${escapeHtml(action.label)}</a>
          <p style="margin:32px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#8a8175">If you didn't ask for this, you can ignore this email. The link expires soon.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

async function send(to: string, subject: string, html: string, devLink: string) {
  if (!resend) {
    // No provider configured: log the link so local development still works.
    console.info(`[email] to=${to} subject="${subject}"\n        ${devLink}`);
    return;
  }
  const { error } = await resend.emails.send({ from: env.emailFrom, to, subject, html });
  if (error) {
    console.error("[email] send failed", error.name);
    throw new Error("Could not send email");
  }
}

export function sendVerificationEmail(to: string, name: string, url: string) {
  return send(
    to,
    "Confirm your email",
    layout(
      `Welcome, ${name}`,
      "Confirm your email address to start sharing recipes on CrunchLy.",
      { label: "Confirm email", url },
    ),
    url,
  );
}

export function sendPasswordResetEmail(to: string, url: string) {
  return send(
    to,
    "Reset your password",
    layout(
      "Reset your password",
      "Someone asked to reset the password on your CrunchLy account. Use the link below to choose a new one.",
      { label: "Choose a new password", url },
    ),
    url,
  );
}

export function sendDeleteAccountEmail(to: string, url: string) {
  return send(
    to,
    "Confirm account deletion",
    layout(
      "Delete your account?",
      "This permanently removes your profile, recipes, comments and saves. There is no undo.",
      { label: "Delete my account", url },
    ),
    url,
  );
}
