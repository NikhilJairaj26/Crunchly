export function resetPasswordTemplate(
  username: string,
  resetUrl: string
) {
  return `
    <div style="font-family: Arial, sans-serif;">
      <h2>Reset Your CrunchLy Password 🔐</h2>

      <p>Hi ${username},</p>

      <p>
        We received a request to reset your password.
      </p>

      <p>
        Click the button below to choose a new password.
      </p>

      <a
        href="${resetUrl}"
        style="
          display:inline-block;
          background:#d97706;
          color:white;
          padding:12px 20px;
          border-radius:8px;
          text-decoration:none;
        "
      >
        Reset Password
      </a>

      <p style="margin-top:20px;">
        This link expires in 1 hour.
      </p>

      <p>
        If you didn't request this, you can safely ignore this email.
      </p>
    </div>
  `;
}