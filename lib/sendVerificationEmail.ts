import { resend } from "./email";

import { verifyEmailTemplate } from "./emails/verify-email";

export async function sendVerificationEmail(
  email: string,
  username: string,
  token: string
) {
  const verificationUrl =
    `${process.env.APP_URL}/verify-email?token=${token}`;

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