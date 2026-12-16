import "server-only";

function optional(name: string) {
  const value = process.env[name];
  return value && value.length > 0 ? value : undefined;
}

export const env = {
  appUrl: (optional("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
  mobileScheme: optional("MOBILE_APP_SCHEME") ?? "crunchly",
  google:
    optional("GOOGLE_CLIENT_ID") && optional("GOOGLE_CLIENT_SECRET")
      ? { clientId: optional("GOOGLE_CLIENT_ID")!, clientSecret: optional("GOOGLE_CLIENT_SECRET")! }
      : undefined,
  resendKey: optional("RESEND_API_KEY"),
  emailFrom: optional("EMAIL_FROM") ?? "CrunchLy <onboarding@resend.dev>",
  cloudinary:
    optional("CLOUDINARY_CLOUD_NAME") && optional("CLOUDINARY_API_KEY") && optional("CLOUDINARY_API_SECRET")
      ? {
          cloudName: optional("CLOUDINARY_CLOUD_NAME")!,
          apiKey: optional("CLOUDINARY_API_KEY")!,
          apiSecret: optional("CLOUDINARY_API_SECRET")!,
        }
      : undefined,
  /** Set REQUIRE_EMAIL_VERIFICATION=false until a sending domain is set up. */
  requireEmailVerification: optional("REQUIRE_EMAIL_VERIFICATION") !== "false",
  isProduction: process.env.NODE_ENV === "production",
};
