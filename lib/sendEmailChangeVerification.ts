// lib/sendEmailChangeVerification.ts

import { Resend } from "resend";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

export async function sendEmailChangeVerification(
  email: string,
  username: string,
  token: string
) {
  const verificationUrl =
    `${process.env.NEXTAUTH_URL}/verify-email-change?token=${token}`;

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;">
      <h1>Confirm Your New Email</h1>

      <p>
        Hi ${username},
      </p>

      <p>
        You requested to change the email address
        on your CrunchLy account.
      </p>

      <p>
        Click the button below to verify
        your new email address.
      </p>

      <a
        href="${verificationUrl}"
        style="
          display:inline-block;
          padding:12px 24px;
          background:#d97706;
          color:white;
          text-decoration:none;
          border-radius:8px;
          margin-top:12px;
        "
      >
        Verify New Email
      </a>

      <p style="margin-top:24px;">
        If you did not request this change,
        you can safely ignore this email.
      </p>
    </div>
  `;

  const result =
    await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: email,
      subject:
        "Verify your new CrunchLy email address",
      html,
    });

  console.log(
    "Email change verification sent:",
    result
  );
}