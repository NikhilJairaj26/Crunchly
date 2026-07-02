import { Resend } from "resend";

import { resetPasswordTemplate }
from "@/lib/emails/templates/reset-password";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

export async function sendPasswordResetEmail(
  email: string,
  username: string,
  token: string
) {
  const resetUrl =
    `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;

  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: "Reset your CrunchLy password",
    html: resetPasswordTemplate(
      username,
      resetUrl
    ),
  });

  console.log(
    "Password reset email sent:",
    result
  );
}