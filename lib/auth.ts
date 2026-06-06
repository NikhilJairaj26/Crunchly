import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";

export const authOptions: AuthOptions = {
  session: {
    strategy: "jwt",
  },

  providers: [
    CredentialsProvider({
      name: "credentials",

      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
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
    async jwt({ token, user }) {
        if (user) {
        token.id = user.id;
        }

        return token;
    },

    async session({ session, token }) {
        if (session.user) {
        session.user.id = token.id as string;
        }

        return session;
    },
    },
  secret: process.env.NEXTAUTH_SECRET,
};