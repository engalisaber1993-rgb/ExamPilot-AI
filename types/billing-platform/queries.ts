/**
 * Enterprise Billing Platform — query types.
 */

import type { BaseListQuery } from "./common";
import type {
  BillingInterval,
  InvoiceStatus,
  PaymentProvider,
  PaymentStatus,
  PlanTier,
  SubscriptionStatus,
} from "./enums";

export type PlanQuery = BaseListQuery & {
  tier?: PlanTier;
  interval?: BillingInterval;
  isActive?: boolean;
};

export type SubscriptionQuery = BaseListQuery & {
  customerId?: string;
  planTier?: PlanTier;
  status?: SubscriptionStatus;
};

export type InvoiceQuery = BaseListQuery & {
  customerId?: string;
  subscriptionId?: string;
  status?: InvoiceStatus;
  fromDate?: string;
  toDate?: string;
};

export type PaymentQuery = BaseListQuery & {
  customerId?: string;
  invoiceId?: string;
  status?: PaymentStatus;
  provider?: PaymentProvider;
};

export type CouponQuery = BaseListQuery & {
  code?: string;
  isActive?: boolean;
};

export type UsageQuery = BaseListQuery & {
  customerId: string;
  subscriptionId?: string;
  fromDate?: string;
  toDate?: string;
};

export type PurchaseHistoryQuery = BaseListQuery & {
  customerId: string;
  fromDate?: string;
  toDate?: string;
};

export type RevenueQuery = {
  fromDate: string;
  toDate: string;
  currency?: string;
  groupBy?: "day" | "week" | "month";
};

export type AffiliateQuery = BaseListQuery & {
  userId?: string;
  isActive?: boolean;
};

export type ContractQuery = BaseListQuery & {
  organizationId?: string;
  status?: import("./enums").ContractStatus;
};

export type SeatQuery = BaseListQuery & {
  subscriptionId: string;
};

export type LicenseQuery = BaseListQuery & {
  customerId?: string;
  subscriptionId?: string;
  status?: import("./enums").LicenseStatus;
};

export type RefundQuery = BaseListQuery & {
  customerId?: string;
  paymentId?: string;
};

export type WalletTransactionQuery = BaseListQuery & {
  walletId: string;
};

export type CreditLedgerQuery = BaseListQuery & {
  customerId: string;
  unit?: import("./enums").UsageUnit;
};
