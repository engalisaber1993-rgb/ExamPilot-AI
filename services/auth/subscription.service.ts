import { prisma } from "@/lib/db/prisma";
import type { AuthSubscription } from "@/types/auth";
import type { SubscriptionPlan, SubscriptionStatus } from "@/types/auth";

function mapSubscription(sub: {
  id: string;
  userId: string;
  plan: string;
  status: string;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  trialEndsAt: Date | null;
}): AuthSubscription {
  return {
    id: sub.id,
    userId: sub.userId,
    plan: sub.plan as SubscriptionPlan,
    status: sub.status as SubscriptionStatus,
    currentPeriodStart: sub.currentPeriodStart,
    currentPeriodEnd: sub.currentPeriodEnd,
    cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
    trialEndsAt: sub.trialEndsAt,
  };
}

export const subscriptionService = {
  async getByUserId(userId: string): Promise<AuthSubscription | null> {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });
    return subscription ? mapSubscription(subscription) : null;
  },

  async createFreeSubscription(userId: string) {
    return prisma.subscription.create({
      data: { userId },
    });
  },

  async upgradePlan(userId: string, plan: SubscriptionPlan) {
    return prisma.subscription.upsert({
      where: { userId },
      create: { userId, plan, status: "ACTIVE" },
      update: { plan, status: "ACTIVE" },
    });
  },

  async updateStatus(userId: string, status: SubscriptionStatus) {
    return prisma.subscription.update({
      where: { userId },
      data: { status },
    });
  },

  async isPremium(userId: string): Promise<boolean> {
    const sub = await this.getByUserId(userId);
    if (!sub) return false;
    return (
      (sub.plan === "PREMIUM" || sub.plan === "ENTERPRISE") &&
      (sub.status === "ACTIVE" || sub.status === "TRIALING")
    );
  },

  async startTrial(userId: string, trialDays = 14) {
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + trialDays);

    return prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        plan: "PREMIUM",
        status: "TRIALING",
        trialEndsAt,
      },
      update: {
        plan: "PREMIUM",
        status: "TRIALING",
        trialEndsAt,
      },
    });
  },

  async cancelAtPeriodEnd(userId: string) {
    return prisma.subscription.update({
      where: { userId },
      data: { cancelAtPeriodEnd: true },
    });
  },
} as const;
