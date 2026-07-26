import type { NextAuthConfig } from "next-auth";
import type { UserRole } from "@/types/auth";

/**
 * Edge-compatible auth config (no Node-only imports).
 * Used by proxy/middleware for session checks.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.roles = user.roles;
        token.permissions = user.permissions;
        token.subscriptionPlan = user.subscriptionPlan;
        token.language = user.language;
        token.locale = user.locale;
        token.theme = user.theme;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.roles = (token.roles as UserRole[]) ?? [];
        session.user.permissions = (token.permissions as string[]) ?? [];
        session.user.subscriptionPlan = (token.subscriptionPlan as string) ?? "FREE";
        session.user.language = (token.language as string) ?? "EN";
        session.user.locale = (token.locale as string) ?? "en-US";
        session.user.theme = (token.theme as string) ?? "SYSTEM";
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
