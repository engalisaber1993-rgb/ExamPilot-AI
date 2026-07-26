import { auth } from "@/lib/auth";
import type { SessionContext } from "@/types/auth";

export async function getSession() {
  return auth();
}

export async function getSessionContext(): Promise<SessionContext | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  return {
    userId: session.user.id,
    email: session.user.email ?? "",
    roles: session.user.roles ?? [],
    permissions: session.user.permissions ?? [],
    subscriptionPlan: session.user.subscriptionPlan ?? "FREE",
  };
}

export async function requireSession(): Promise<SessionContext> {
  const context = await getSessionContext();
  if (!context) {
    throw new Error("Unauthorized");
  }
  return context;
}

export async function getCurrentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}
