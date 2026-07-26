import type { DefaultSession } from "next-auth";
import type { UserRole } from "./enums";

/** Extended NextAuth session shape used across server and client. */
export type AuthSessionUser = DefaultSession["user"] & {
  id: string;
  roles: UserRole[];
  permissions: string[];
  subscriptionPlan: string;
  language: string;
  locale: string;
  theme: string;
};

declare module "next-auth" {
  interface Session {
    user: AuthSessionUser;
  }

  interface User {
    roles?: UserRole[];
    permissions?: string[];
    subscriptionPlan?: string;
    language?: string;
    locale?: string;
    theme?: string;
  }
}

export type SessionContext = {
  userId: string;
  email: string;
  roles: UserRole[];
  permissions: string[];
  subscriptionPlan: string;
};
