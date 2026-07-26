/**
 * Enterprise Billing Platform — domain enumerations.
 */

/** Subscription plan tiers. */
export const PlanTier = {
  FREE: "free",
  BASIC: "basic",
  PRO: "pro",
  PREMIUM: "premium",
  ENTERPRISE: "enterprise",
  TEAM: "team",
  STUDENT: "student",
} as const;

export type PlanTier = (typeof PlanTier)[keyof typeof PlanTier];

/** Billing interval for recurring plans. */
export const BillingInterval = {
  MONTHLY: "monthly",
  YEARLY: "yearly",
  LIFETIME: "lifetime",
} as const;

export type BillingInterval =
  (typeof BillingInterval)[keyof typeof BillingInterval];

/** Subscription lifecycle status. */
export const SubscriptionStatus = {
  ACTIVE: "active",
  TRIALING: "trialing",
  PAST_DUE: "past_due",
  PAUSED: "paused",
  CANCELED: "canceled",
  EXPIRED: "expired",
  INCOMPLETE: "incomplete",
} as const;

export type SubscriptionStatus =
  (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus];

/** Payment provider identifiers. */
export const PaymentProvider = {
  STRIPE: "stripe",
  PADDLE: "paddle",
  MOYASAR: "moyasar",
  PAYTABS: "paytabs",
  STC_PAY: "stc_pay",
  APPLE_PAY: "apple_pay",
  GOOGLE_PAY: "google_pay",
  MADA: "mada",
  VISA: "visa",
  MASTERCARD: "mastercard",
  PAYPAL: "paypal",
} as const;

export type PaymentProvider =
  (typeof PaymentProvider)[keyof typeof PaymentProvider];

/** Payment method type classification. */
export const PaymentMethodType = {
  CARD: "card",
  WALLET: "wallet",
  BANK_TRANSFER: "bank_transfer",
  MOBILE_PAY: "mobile_pay",
  PAYPAL: "paypal",
} as const;

export type PaymentMethodType =
  (typeof PaymentMethodType)[keyof typeof PaymentMethodType];

/** Payment transaction status. */
export const PaymentStatus = {
  PENDING: "pending",
  PROCESSING: "processing",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  CANCELED: "canceled",
  REQUIRES_ACTION: "requires_action",
} as const;

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

/** Invoice lifecycle status. */
export const InvoiceStatus = {
  DRAFT: "draft",
  OPEN: "open",
  PAID: "paid",
  VOID: "void",
  UNCOLLECTIBLE: "uncollectible",
  OVERDUE: "overdue",
} as const;

export type InvoiceStatus = (typeof InvoiceStatus)[keyof typeof InvoiceStatus];

/** Refund status. */
export const RefundStatus = {
  PENDING: "pending",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  CANCELED: "canceled",
} as const;

export type RefundStatus = (typeof RefundStatus)[keyof typeof RefundStatus];

/** Coupon discount type. */
export const DiscountType = {
  PERCENTAGE: "percentage",
  FIXED_AMOUNT: "fixed_amount",
  FREE_TRIAL: "free_trial",
} as const;

export type DiscountType = (typeof DiscountType)[keyof typeof DiscountType];

/** Coupon duration strategy. */
export const CouponDuration = {
  ONCE: "once",
  REPEATING: "repeating",
  FOREVER: "forever",
} as const;

export type CouponDuration =
  (typeof CouponDuration)[keyof typeof CouponDuration];

/** Wallet transaction type. */
export const WalletTransactionType = {
  CREDIT: "credit",
  DEBIT: "debit",
  HOLD: "hold",
  RELEASE: "release",
  REFUND: "refund",
} as const;

export type WalletTransactionType =
  (typeof WalletTransactionType)[keyof typeof WalletTransactionType];

/** Credit ledger entry type. */
export const CreditType = {
  PURCHASE: "purchase",
  GRANT: "grant",
  USAGE: "usage",
  EXPIRY: "expiry",
  REFUND: "refund",
  BONUS: "bonus",
} as const;

export type CreditType = (typeof CreditType)[keyof typeof CreditType];

/** Usage metering unit. */
export const UsageUnit = {
  API_CALL: "api_call",
  AI_TOKEN: "ai_token",
  STORAGE_MB: "storage_mb",
  SEAT: "seat",
  EXAM_ATTEMPT: "exam_attempt",
  TUTOR_SESSION: "tutor_session",
} as const;

export type UsageUnit = (typeof UsageUnit)[keyof typeof UsageUnit];

/** License status. */
export const LicenseStatus = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
  REVOKED: "revoked",
  EXPIRED: "expired",
} as const;

export type LicenseStatus = (typeof LicenseStatus)[keyof typeof LicenseStatus];

/** Affiliate commission model. */
export const CommissionModel = {
  PERCENTAGE: "percentage",
  FIXED: "fixed",
  TIERED: "tiered",
} as const;

export type CommissionModel =
  (typeof CommissionModel)[keyof typeof CommissionModel];

/** Referral reward type. */
export const ReferralRewardType = {
  CREDIT: "credit",
  DISCOUNT: "discount",
  FREE_MONTH: "free_month",
} as const;

export type ReferralRewardType =
  (typeof ReferralRewardType)[keyof typeof ReferralRewardType];

/** Enterprise contract status. */
export const ContractStatus = {
  DRAFT: "draft",
  PENDING_SIGNATURE: "pending_signature",
  ACTIVE: "active",
  RENEWAL_PENDING: "renewal_pending",
  EXPIRED: "expired",
  TERMINATED: "terminated",
} as const;

export type ContractStatus =
  (typeof ContractStatus)[keyof typeof ContractStatus];

/** Billing event types for platform integration. */
export const BillingEventType = {
  SUBSCRIPTION_CREATED: "subscription_created",
  SUBSCRIPTION_UPDATED: "subscription_updated",
  SUBSCRIPTION_CANCELED: "subscription_canceled",
  SUBSCRIPTION_PAUSED: "subscription_paused",
  SUBSCRIPTION_RESUMED: "subscription_resumed",
  PLAN_UPGRADED: "plan_upgraded",
  PLAN_DOWNGRADED: "plan_downgraded",
  PAYMENT_SUCCEEDED: "payment_succeeded",
  PAYMENT_FAILED: "payment_failed",
  INVOICE_GENERATED: "invoice_generated",
  INVOICE_PAID: "invoice_paid",
  INVOICE_VOIDED: "invoice_voided",
  REFUND_ISSUED: "refund_issued",
  TRIAL_STARTED: "trial_started",
  TRIAL_ENDED: "trial_ended",
  USAGE_RECORDED: "usage_recorded",
  WALLET_UPDATED: "wallet_updated",
} as const;

export type BillingEventType =
  (typeof BillingEventType)[keyof typeof BillingEventType];

/** Supported currency codes (ISO 4217). */
export const CurrencyCode = {
  USD: "USD",
  EUR: "EUR",
  GBP: "GBP",
  SAR: "SAR",
  AED: "AED",
} as const;

export type CurrencyCode = (typeof CurrencyCode)[keyof typeof CurrencyCode];

/** Tax calculation strategy. */
export const TaxStrategy = {
  INCLUSIVE: "inclusive",
  EXCLUSIVE: "exclusive",
  EXEMPT: "exempt",
} as const;

export type TaxStrategy = (typeof TaxStrategy)[keyof typeof TaxStrategy];

/** Billing mode for a plan. */
export const BillingMode = {
  RECURRING: "recurring",
  ONE_TIME: "one_time",
  USAGE_BASED: "usage_based",
  HYBRID: "hybrid",
} as const;

export type BillingMode = (typeof BillingMode)[keyof typeof BillingMode];
