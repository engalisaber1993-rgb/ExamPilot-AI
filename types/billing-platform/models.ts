/**
 * Enterprise Billing Platform — domain entity models.
 */

import type {
  AuditTimestamps,
  BillingAddress,
  CustomerRef,
  EnterpriseMetadata,
  EntityId,
  IsoTimestamp,
  Money,
  ProviderRef,
  TaxLine,
} from "./common";
import type {
  BillingInterval,
  BillingMode,
  CommissionModel,
  ContractStatus,
  CouponDuration,
  CreditType,
  DiscountType,
  InvoiceStatus,
  LicenseStatus,
  PaymentMethodType,
  PaymentProvider,
  PaymentStatus,
  PlanTier,
  ReferralRewardType,
  RefundStatus,
  SubscriptionStatus,
  UsageUnit,
  WalletTransactionType,
} from "./enums";

/** Plan definition — pricing and feature entitlements. */
export type Plan = {
  id: EntityId;
  tier: PlanTier;
  name: string;
  description?: string;
  interval: BillingInterval;
  billingMode: BillingMode;
  price: Money;
  trialDays?: number;
  seatLimit?: number;
  usageLimits?: Partial<Record<UsageUnit, number>>;
  features: string[];
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Plan price variant for a specific interval. */
export type PlanPrice = {
  id: EntityId;
  planId: EntityId;
  interval: BillingInterval;
  price: Money;
  providerRefs?: Partial<Record<PaymentProvider, string>>;
} & AuditTimestamps;

/** Active subscription for a customer. */
export type Subscription = {
  id: EntityId;
  customerId: EntityId;
  planId: EntityId;
  planTier: PlanTier;
  interval: BillingInterval;
  status: SubscriptionStatus;
  currentPeriodStart: IsoTimestamp;
  currentPeriodEnd: IsoTimestamp;
  cancelAtPeriodEnd: boolean;
  canceledAt?: IsoTimestamp | null;
  pausedAt?: IsoTimestamp | null;
  resumedAt?: IsoTimestamp | null;
  trialStart?: IsoTimestamp | null;
  trialEnd?: IsoTimestamp | null;
  autoRenew: boolean;
  quantity: number;
  couponId?: EntityId | null;
  providerRef?: ProviderRef | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Invoice line item. */
export type InvoiceLineItem = {
  id: EntityId;
  description: string;
  quantity: number;
  unitPrice: Money;
  amount: Money;
  planId?: EntityId;
  usageUnit?: UsageUnit;
  metadata?: EnterpriseMetadata;
};

/** Invoice document. */
export type Invoice = {
  id: EntityId;
  number: string;
  customerId: EntityId;
  subscriptionId?: EntityId | null;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  subtotal: Money;
  discountTotal: Money;
  taxLines: TaxLine[];
  taxTotal: Money;
  total: Money;
  amountPaid: Money;
  amountDue: Money;
  currency: Money["currency"];
  dueDate?: IsoTimestamp | null;
  paidAt?: IsoTimestamp | null;
  billingAddress?: BillingAddress;
  pdfUrl?: string | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Payment transaction record. */
export type Payment = {
  id: EntityId;
  customerId: EntityId;
  invoiceId?: EntityId | null;
  subscriptionId?: EntityId | null;
  amount: Money;
  status: PaymentStatus;
  provider: PaymentProvider;
  methodType: PaymentMethodType;
  providerRef?: ProviderRef | null;
  failureReason?: string | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Customer wallet balance. */
export type Wallet = {
  id: EntityId;
  customerId: EntityId;
  balance: Money;
  heldBalance: Money;
  availableBalance: Money;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Wallet ledger transaction. */
export type WalletTransaction = {
  id: EntityId;
  walletId: EntityId;
  customerId: EntityId;
  type: WalletTransactionType;
  amount: Money;
  balanceAfter: Money;
  description: string;
  referenceId?: EntityId;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Credit balance and ledger entry. */
export type CreditBalance = {
  id: EntityId;
  customerId: EntityId;
  balance: number;
  unit: UsageUnit;
  expiresAt?: IsoTimestamp | null;
} & AuditTimestamps;

export type CreditLedgerEntry = {
  id: EntityId;
  customerId: EntityId;
  type: CreditType;
  amount: number;
  unit: UsageUnit;
  balanceAfter: number;
  description: string;
  referenceId?: EntityId;
} & AuditTimestamps;

/** Coupon definition. */
export type Coupon = {
  id: EntityId;
  code: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  duration: CouponDuration;
  durationMonths?: number;
  maxRedemptions?: number;
  redemptionCount: number;
  validFrom?: IsoTimestamp | null;
  validUntil?: IsoTimestamp | null;
  applicablePlanTiers?: PlanTier[];
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Applied discount on a subscription or invoice. */
export type Discount = {
  id: EntityId;
  couponId: EntityId;
  customerId: EntityId;
  subscriptionId?: EntityId | null;
  invoiceId?: EntityId | null;
  amount: Money;
  appliedAt: IsoTimestamp;
  expiresAt?: IsoTimestamp | null;
} & AuditTimestamps;

/** Trial period record. */
export type Trial = {
  id: EntityId;
  customerId: EntityId;
  subscriptionId: EntityId;
  planId: EntityId;
  startDate: IsoTimestamp;
  endDate: IsoTimestamp;
  convertedAt?: IsoTimestamp | null;
  canceledAt?: IsoTimestamp | null;
} & AuditTimestamps;

/** Affiliate partner account. */
export type Affiliate = {
  id: EntityId;
  userId: EntityId;
  code: string;
  commissionModel: CommissionModel;
  commissionRate: number;
  totalEarnings: Money;
  pendingPayout: Money;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Affiliate commission record. */
export type AffiliateCommission = {
  id: EntityId;
  affiliateId: EntityId;
  referredCustomerId: EntityId;
  paymentId: EntityId;
  amount: Money;
  status: "pending" | "approved" | "paid" | "reversed";
} & AuditTimestamps;

/** Referral program entry. */
export type Referral = {
  id: EntityId;
  referrerId: EntityId;
  referredCustomerId: EntityId;
  code: string;
  rewardType: ReferralRewardType;
  rewardValue: number;
  rewardedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Refund record. */
export type Refund = {
  id: EntityId;
  paymentId: EntityId;
  customerId: EntityId;
  amount: Money;
  status: RefundStatus;
  reason?: string;
  providerRef?: ProviderRef | null;
} & AuditTimestamps;

/** Usage metering record. */
export type UsageRecord = {
  id: EntityId;
  customerId: EntityId;
  subscriptionId: EntityId;
  unit: UsageUnit;
  quantity: number;
  timestamp: IsoTimestamp;
  idempotencyKey?: string;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Usage summary for a billing period. */
export type UsageSummary = {
  customerId: EntityId;
  subscriptionId: EntityId;
  periodStart: IsoTimestamp;
  periodEnd: IsoTimestamp;
  usage: Partial<Record<UsageUnit, number>>;
  limits: Partial<Record<UsageUnit, number>>;
  overages: Partial<Record<UsageUnit, number>>;
};

/** Purchase history entry. */
export type PurchaseRecord = {
  id: EntityId;
  customerId: EntityId;
  type: "subscription" | "one_time" | "credit" | "addon";
  description: string;
  amount: Money;
  paymentId?: EntityId | null;
  invoiceId?: EntityId | null;
  planId?: EntityId | null;
  purchasedAt: IsoTimestamp;
} & AuditTimestamps;

/** Software license key. */
export type License = {
  id: EntityId;
  key: string;
  customerId: EntityId;
  subscriptionId: EntityId;
  planTier: PlanTier;
  status: LicenseStatus;
  seatCount: number;
  activatedSeats: number;
  expiresAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Seat assignment within a team/enterprise subscription. */
export type Seat = {
  id: EntityId;
  subscriptionId: EntityId;
  licenseId?: EntityId | null;
  userId: EntityId;
  email: string;
  role: "owner" | "admin" | "member";
  assignedAt: IsoTimestamp;
  revokedAt?: IsoTimestamp | null;
} & AuditTimestamps;

/** Family plan group. */
export type FamilyPlan = {
  id: EntityId;
  ownerId: EntityId;
  subscriptionId: EntityId;
  memberIds: EntityId[];
  maxMembers: number;
  name?: string;
} & AuditTimestamps;

/** Enterprise contract for custom billing terms. */
export type EnterpriseContract = {
  id: EntityId;
  organizationId: EntityId;
  organizationName: string;
  status: ContractStatus;
  planTier: PlanTier;
  seatCount: number;
  customPrice: Money;
  billingInterval: BillingInterval;
  startDate: IsoTimestamp;
  endDate: IsoTimestamp;
  renewalDate?: IsoTimestamp | null;
  signedAt?: IsoTimestamp | null;
  terms?: string;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Revenue analytics snapshot. */
export type RevenueSnapshot = {
  periodStart: IsoTimestamp;
  periodEnd: IsoTimestamp;
  currency: Money["currency"];
  grossRevenue: number;
  netRevenue: number;
  refunds: number;
  discounts: number;
  taxes: number;
  mrr: number;
  arr: number;
  activeSubscriptions: number;
  churnRate: number;
  newSubscriptions: number;
  canceledSubscriptions: number;
  byPlanTier: Partial<Record<PlanTier, number>>;
  byProvider: Partial<Record<PaymentProvider, number>>;
};

/** Email receipt payload (no sending — data model only). */
export type EmailReceipt = {
  id: EntityId;
  customerId: EntityId;
  invoiceId: EntityId;
  paymentId?: EntityId | null;
  recipientEmail: string;
  subject: string;
  sentAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Billing customer aggregate. */
export type BillingCustomer = CustomerRef & {
  id: EntityId;
  defaultPaymentProvider?: PaymentProvider | null;
  walletId?: EntityId | null;
  activeSubscriptionId?: EntityId | null;
} & AuditTimestamps;
