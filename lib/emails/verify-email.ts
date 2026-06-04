export function verifyEmailTemplate(
  username: string,
  verificationUrl: string
) {
  return `
    <div style="font-family: Arial, sans-serif;">
      <h2>Welcome to CrunchLy 🍳</h2>

      <p>Hi ${username},</p>

      <p>
        Please verify your email address by clicking the button below.
      </p>

      <a
        href="${verificationUrl}"
        style="
          display:inline-block;
          background:#d97706;
          color:white;
          padding:12px 20px;
          border-radius:8px;
          text-decoration:none;
        "
      >
        Verify Email
      </a>

      <p style="margin-top:20px;">
        If you did not create this account,
        you can safely ignore this email.
      </p>
    </div>
  `;
}