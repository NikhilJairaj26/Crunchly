export function verifyEmailTemplate(
  username: string,
  verificationUrl: string
) {
  return `
    <div style="font-family: Arial, sans-serif;">
      <h2>Welcome to CrunchLy 🍳</h2>

      <p>
        Hi ${username},
      </p>

      <p>
        Please verify your email address by clicking the button below.
      </p>

      <p>
        <a
          href="${verificationUrl}"
          style="
            background:#d97706;
            color:white;
            padding:12px 20px;
            text-decoration:none;
            border-radius:8px;
          "
        >
          Verify Email
        </a>
      </p>

      <p>
        If you did not create this account,
        you can safely ignore this email.
      </p>
    </div>
  `;
}