import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/db/prisma";

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    GoogleProvider({
      clientId:
        process.env.GOOGLE_CLIENT_ID!,
      clientSecret:
        process.env
          .GOOGLE_CLIENT_SECRET!,
    }),

    CredentialsProvider({
      name: "credentials",

      credentials: {
        email: {},
        password: {},
      },

      async authorize(
        credentials
      ) {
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

        const isValid =
          await bcrypt.compare(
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
    async signIn({
      user,
      account,
    }) {
      if (
        account?.provider ===
          "google" &&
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

    async jwt({
      token,
      user,
    }) {
      if (user) {
        token.id = user.id;
      }

      if (token.id) {
        const dbUser =
          await prisma.user.findUnique({
            where: {
              id: Number(token.id),
            },
            select: {
              username: true,
              email: true,
              avatarUrl: true,
            },
          });

        if (dbUser) {
          token.name =
            dbUser.username;

          token.email =
            dbUser.email;

          token.avatarUrl =
            dbUser.avatarUrl;
        }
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

        session.user.name =
          token.name as string;

        session.user.email =
          token.email as string;

        session.user.image =
          token.avatarUrl as string;
      }

      return session;
    },
  },

  secret:
    process.env.NEXTAUTH_SECRET,
};