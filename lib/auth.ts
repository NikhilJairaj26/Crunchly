import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { expo } from "@better-auth/expo";

import { db } from "./db";
import * as schema from "./db/schema";
import { sendDeleteAccountEmail, sendPasswordResetEmail, sendVerificationEmail } from "./email";
import { env } from "./env";
import { getSettings } from "./services/settings";
import { RESERVED_USERNAMES, USERNAME_PATTERN, generateUsernameBase } from "./usernames";
import { eq } from "drizzle-orm";

async function uniqueUsername(seed: string) {
  const base = generateUsernameBase(seed);
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = attempt === 0 ? base : `${base.slice(0, 24)}_${Math.floor(Math.random() * 9000 + 1000)}`;
    const taken = await db.query.user.findFirst({
      where: eq(schema.user.username, candidate),
      columns: { id: true },
    });
    if (!taken) return candidate;
  }
  return `cook_${crypto.randomUUID().slice(0, 8)}`;
}

export const auth = betterAuth({
  appName: "CrunchLy",
  baseURL: env.appUrl,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
      rateLimit: schema.rateLimit,
    },
  }),

  trustedOrigins: [
    env.appUrl,
    `${env.mobileScheme}://`,
    // Expo Go during development
    ...(env.isProduction ? [] : ["exp://", "http://localhost:8081"]),
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: env.requireEmailVerification,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: !env.requireEmailVerification,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 30,
    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail(user.email, url);
    },
  },

  emailVerification: {
    sendOnSignUp: env.requireEmailVerification,
    sendOnSignIn: env.requireEmailVerification,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail(user.email, user.name, url);
    },
  },

  socialProviders: env.google
    ? {
        google: {
          clientId: env.google.clientId,
          clientSecret: env.google.clientSecret,
          prompt: "select_account",
        },
      }
    : {},

  account: {
    encryptOAuthTokens: true,
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },

  verification: {
    // Tokens are stored as hashes, so a database leak can't be used to reset passwords.
    storeIdentifier: "hashed",
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },

  user: {
    additionalFields: {
      bio: { type: "string", required: false, input: false },
      location: { type: "string", required: false, input: false },
      website: { type: "string", required: false, input: false },
    },
    // Changing email needs a confirmation email, so it's only on once a mail service is set up.
    changeEmail: { enabled: Boolean(env.resendKey) },
    deleteUser: {
      enabled: true,
      // With email set up, deletion is confirmed by a link. Without it, the password (or a fresh login) confirms it.
      ...(env.resendKey
        ? {
            sendDeleteAccountVerification: async ({ user, url }: { user: { email: string }; url: string }) => {
              await sendDeleteAccountEmail(user.email, url);
            },
          }
        : {}),
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (data) => {
          if (!(await getSettings()).signupsOpen) throw new APIError("FORBIDDEN", { message: "We're not taking new cooks right now. Try again soon." });
          // Google sign-ups arrive without a username; give them one they can change later.
          if (!data.username) {
            const username = await uniqueUsername(data.name || data.email.split("@")[0]);
            return { data: { ...data, username, displayUsername: username } };
          }
          return { data };
        },
      },
    },
    session: {
      create: {
        before: async (data) => {
          const u = await db.query.user.findFirst({ where: eq(schema.user.id, data.userId), columns: { bannedAt: true } });
          if (u?.bannedAt) throw new APIError("FORBIDDEN", { message: "This account has been banned." });
          return { data };
        },
      },
    },
  },

  rateLimit: {
    enabled: env.isProduction,
    storage: "database",
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60 * 10, max: 5 },
      "/request-password-reset": { window: 60 * 10, max: 3 },
      "/send-verification-email": { window: 60 * 10, max: 3 },
      "/is-username-available": { window: 60, max: 30 },
    },
  },

  advanced: {
    ipAddress: { ipAddressHeaders: ["x-real-ip", "x-forwarded-for"] },
  },

  plugins: [
    username({
      minUsernameLength: 3,
      maxUsernameLength: 24,
      usernameValidator: (value) =>
        USERNAME_PATTERN.test(value) && !RESERVED_USERNAMES.has(value.toLowerCase()),
    }),
    expo(),
    // Must be last: lets server actions set auth cookies.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
