import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),

  session: {
    strategy: "jwt",
  },

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret:
        process.env.GOOGLE_CLIENT_SECRET!,
    }),

    CredentialsProvider({
      name: "credentials",

      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        if (
          !credentials?.email ||
          !credentials?.password
        ) {
          return null;
        }

        const user =
          await prisma.user.findUnique({
            where: {
              email:
                credentials.email
                  .trim()
                  .toLowerCase(),
            },
          });

        if (!user) {
          return null;
        }

        if (!user.password) {
          throw new Error(
            "This account uses Google Sign-In."
          );
        }

        if (!user.emailVerified) {
          throw new Error(
            "Please verify your email before logging in."
          );
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isValid) {
          return null;
        }

        return {
          id: String(user.id),
          email: user.email,
          name: user.username,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (
        account?.provider === "google" &&
        user.email
      ) {
        const existingUser =
          await prisma.user.findUnique({
            where: {
              email: user.email,
            },
          });

        if (
          existingUser &&
          !existingUser.emailVerified
        ) {
          await prisma.user.update({
            where: {
              id: existingUser.id,
            },
            data: {
              emailVerified: true,
              verifyToken: null,
            },
          });
        }
      }

      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }

      return token;
    },

    async session({
      session,
      token,
    }) {
      if (session.user) {
        session.user.id =
          token.id as string;
      }

      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};