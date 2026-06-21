import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

const googleClientId =
  process.env.GOOGLE_CLIENT_ID ?? process.env.AUTH_GOOGLE_ID ?? "";
const googleClientSecret =
  process.env.GOOGLE_CLIENT_SECRET ?? process.env.AUTH_GOOGLE_SECRET ?? "";

const hasRealValue = (value: string | undefined) => {
  if (!value) {
    return false;
  }

  return !value.includes("PASTE_") && !value.includes("_HERE");
};

export const isGoogleAuthConfigured =
  hasRealValue(googleClientId) &&
  hasRealValue(googleClientSecret) &&
  hasRealValue(process.env.NEXTAUTH_SECRET) &&
  hasRealValue(process.env.NEXTAUTH_URL);

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "database"
  },
  pages: {
    signIn: "/"
  },
  providers: isGoogleAuthConfigured
    ? [
        GoogleProvider({
          clientId: googleClientId,
          clientSecret: googleClientSecret
        })
      ]
    : [],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }

      return session;
    }
  }
};
