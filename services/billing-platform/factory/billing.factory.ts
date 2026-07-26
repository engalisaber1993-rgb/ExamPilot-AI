/**
 * Enterprise Billing Platform — entity factory and default plan catalog.
 */

import type {
  BillingCustomer,
  Coupon,
  Invoice,
  InvoiceLineItem,
  License,
  Plan,
  PlanFactoryInput,
  PurchaseRecord,
  Seat,
  Subscription,
  Trial,
  Wallet,
} from "@/types/billing-platform";
import {
  BillingInterval,
  BillingMode,
  CurrencyCode,
  InvoiceStatus,
  LicenseStatus,
  PaymentStatus,
  PlanTier,
  SubscriptionStatus,
} from "@/types/billing-platform";

import {
  computePeriodEnd,
  createMoney,
  generateEntityId,
  generateInvoiceNumber,
  generateLicenseKey,
  nowIso,
  zeroMoney,
} from "../utils/billing.utils";

export function createPlan(input: Omit<Plan, "id" | "createdAt" | "updatedAt">): Plan {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createPlanFromInput(input: PlanFactoryInput): Plan {
  return createPlan({
    tier: input.tier,
    name: input.name,
    interval: input.interval,
    billingMode: BillingInterval.LIFETIME === input.interval ? BillingMode.ONE_TIME : BillingMode.RECURRING,
    price: createMoney(input.priceAmount, input.currency ?? CurrencyCode.USD),
    trialDays: input.trialDays,
    seatLimit: input.seatLimit,
    features: input.features ?? [],
    isActive: true,
  });
}

export function createDefaultPlanCatalog(): Plan[] {
  const tiers: Array<{ tier: PlanTier; name: string; monthly: number; yearly: number; lifetime: number; seats?: number }> = [
    { tier: PlanTier.FREE, name: "Free", monthly: 0, yearly: 0, lifetime: 0 },
    { tier: PlanTier.BASIC, name: "Basic", monthly: 9.99, yearly: 99.99, lifetime: 299.99 },
    { tier: PlanTier.PRO, name: "Pro", monthly: 19.99, yearly: 199.99, lifetime: 499.99 },
    { tier: PlanTier.PREMIUM, name: "Premium", monthly: 39.99, yearly: 399.99, lifetime: 999.99 },
    { tier: PlanTier.TEAM, name: "Team", monthly: 79.99, yearly: 799.99, lifetime: 1999.99, seats: 10 },
    { tier: PlanTier.STUDENT, name: "Student", monthly: 4.99, yearly: 49.99, lifetime: 149.99 },
    { tier: PlanTier.ENTERPRISE, name: "Enterprise", monthly: 199.99, yearly: 1999.99, lifetime: 4999.99, seats: 100 },
  ];

  const plans: Plan[] = [];
  for (const t of tiers) {
    plans.push(createPlanFromInput({ tier: t.tier, name: t.name, interval: BillingInterval.MONTHLY, priceAmount: t.monthly, seatLimit: t.seats }));
    plans.push(createPlanFromInput({ tier: t.tier, name: `${t.name} (Yearly)`, interval: BillingInterval.YEARLY, priceAmount: t.yearly, seatLimit: t.seats }));
    if (t.lifetime > 0) {
      plans.push(createPlanFromInput({ tier: t.tier, name: `${t.name} (Lifetime)`, interval: BillingInterval.LIFETIME, priceAmount: t.lifetime, seatLimit: t.seats }));
    }
  }
  return plans;
}

export function createSubscription(
  input: Omit<Subscription, "id" | "createdAt" | "updatedAt">
): Subscription {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createSubscriptionForPlan(
  customerId: string,
  plan: Plan,
  options: { quantity?: number; trialDays?: number; couponId?: string } = {}
): Subscription {
  const now = new Date();
  const periodEnd = computePeriodEnd(now, plan.interval);
  const trialDays = options.trialDays ?? plan.trialDays ?? 0;
  const isTrialing = trialDays > 0;

  return createSubscription({
    customerId,
    planId: plan.id,
    planTier: plan.tier,
    interval: plan.interval,
    status: isTrialing ? SubscriptionStatus.TRIALING : SubscriptionStatus.ACTIVE,
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: periodEnd.toISOString(),
    cancelAtPeriodEnd: false,
    trialStart: isTrialing ? now.toISOString() : null,
    trialEnd: isTrialing ? computePeriodEnd(now, BillingInterval.MONTHLY).toISOString() : null,
    autoRenew: plan.interval !== BillingInterval.LIFETIME,
    quantity: options.quantity ?? 1,
    couponId: options.couponId ?? null,
  });
}

export function createCustomer(
  input: Omit<BillingCustomer, "id" | "createdAt" | "updatedAt">
): BillingCustomer {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createWallet(customerId: string, currency = CurrencyCode.USD): Wallet {
  const now = nowIso();
  const zero = zeroMoney(currency);
  return {
    id: generateEntityId(),
    customerId,
    balance: zero,
    heldBalance: zero,
    availableBalance: zero,
    createdAt: now,
    updatedAt: now,
  };
}

export function createInvoiceDraft(
  customerId: string,
  lineItems: InvoiceLineItem[],
  options: { subscriptionId?: string; prefix?: string } = {}
): Invoice {
  const now = nowIso();
  const currency = lineItems[0]?.amount.currency ?? CurrencyCode.USD;
  const subtotal = lineItems.reduce((sum, li) => sum + li.amount.amount, 0);

  return {
    id: generateEntityId(),
    number: generateInvoiceNumber(options.prefix ?? "INV"),
    customerId,
    subscriptionId: options.subscriptionId ?? null,
    status: InvoiceStatus.DRAFT,
    lineItems,
    subtotal: createMoney(subtotal, currency),
    discountTotal: zeroMoney(currency),
    taxLines: [],
    taxTotal: zeroMoney(currency),
    total: createMoney(subtotal, currency),
    amountPaid: zeroMoney(currency),
    amountDue: createMoney(subtotal, currency),
    currency,
    createdAt: now,
    updatedAt: now,
  };
}

export function createInvoiceLineItem(
  description: string,
  unitPrice: import("@/types/billing-platform").Money,
  quantity = 1,
  planId?: string
): InvoiceLineItem {
  return {
    id: generateEntityId(),
    description,
    quantity,
    unitPrice,
    amount: createMoney(unitPrice.amount * quantity, unitPrice.currency),
    planId,
  };
}

export function createCoupon(
  input: Omit<Coupon, "id" | "redemptionCount" | "createdAt" | "updatedAt">
): Coupon {
  const now = nowIso();
  return { ...input, id: generateEntityId(), redemptionCount: 0, createdAt: now, updatedAt: now };
}

export function createTrial(
  customerId: string,
  subscriptionId: string,
  planId: string,
  trialDays: number
): Trial {
  const now = new Date();
  const end = new Date(now);
  end.setDate(end.getDate() + trialDays);
  const ts = nowIso();

  return {
    id: generateEntityId(),
    customerId,
    subscriptionId,
    planId,
    startDate: now.toISOString(),
    endDate: end.toISOString(),
    createdAt: ts,
    updatedAt: ts,
  };
}

export function createLicense(customerId: string, subscriptionId: string, planTier: PlanTier, seatCount = 1): License {
  const now = nowIso();
  return {
    id: generateEntityId(),
    key: generateLicenseKey(),
    customerId,
    subscriptionId,
    planTier,
    status: LicenseStatus.ACTIVE,
    seatCount,
    activatedSeats: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function createSeat(
  subscriptionId: string,
  userId: string,
  email: string,
  role: Seat["role"] = "member"
): Seat {
  const now = nowIso();
  return {
    id: generateEntityId(),
    subscriptionId,
    userId,
    email,
    role,
    assignedAt: now,
    createdAt: now,
    updatedAt: now,
  };
}

export function createPurchaseRecord(
  input: Omit<PurchaseRecord, "id" | "createdAt" | "updatedAt">
): PurchaseRecord {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createSucceededPaymentStub(
  customerId: string,
  amount: import("@/types/billing-platform").Money,
  invoiceId?: string
): import("@/types/billing-platform").Payment {
  const now = nowIso();
  return {
    id: generateEntityId(),
    customerId,
    invoiceId: invoiceId ?? null,
    amount,
    status: PaymentStatus.SUCCEEDED,
    provider: "stripe" as const,
    methodType: "card" as const,
    createdAt: now,
    updatedAt: now,
  };
}
