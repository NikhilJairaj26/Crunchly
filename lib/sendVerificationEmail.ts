import { Resend } from "resend";

import { verifyEmailTemplate }
from "@/lib/emails/verify-email";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

export async function sendVerificationEmail(
  email: string,
  username: string,
  token: string
) {
  const verificationUrl =
    `${process.env.NEXTAUTH_URL}/verify-email?token=${token}`;

  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: "Verify your CrunchLy account",
    html: verifyEmailTemplate(
      username,
      verificationUrl
    ),
  });
}