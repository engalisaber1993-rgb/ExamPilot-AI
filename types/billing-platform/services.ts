/**
 * Enterprise Billing Platform — service interface contracts.
 */

import type { PaginatedResult } from "./common";
import type { BillingAdapterDependencies } from "./integration";
import type {
  Affiliate,
  AffiliateCommission,
  BillingCustomer,
  Coupon,
  CreditBalance,
  CreditLedgerEntry,
  Discount,
  EmailReceipt,
  EnterpriseContract,
  FamilyPlan,
  Invoice,
  License,
  Payment,
  Plan,
  PurchaseRecord,
  Referral,
  Refund,
  RevenueSnapshot,
  Seat,
  Subscription,
  Trial,
  UsageRecord,
  UsageSummary,
  Wallet,
  WalletTransaction,
} from "./models";
import type {
  AffiliateQuery,
  ContractQuery,
  CouponQuery,
  CreditLedgerQuery,
  InvoiceQuery,
  LicenseQuery,
  PaymentQuery,
  PlanQuery,
  PurchaseHistoryQuery,
  RefundQuery,
  RevenueQuery,
  SeatQuery,
  SubscriptionQuery,
  UsageQuery,
  WalletTransactionQuery,
} from "./queries";
import type { BillingServiceResult } from "./result";
import type { IBillingStore } from "./store";

/** Plan management service. */
export interface IPlanService {
  create(input: Omit<Plan, "id" | "createdAt" | "updatedAt">): Promise<BillingServiceResult<Plan>>;
  update(planId: string, patch: Partial<Plan>): Promise<BillingServiceResult<Plan>>;
  getById(planId: string): Promise<BillingServiceResult<Plan>>;
  getByTier(tier: Plan["tier"], interval: Plan["interval"]): Promise<BillingServiceResult<Plan>>;
  list(query?: PlanQuery): Promise<BillingServiceResult<PaginatedResult<Plan>>>;
  deactivate(planId: string): Promise<BillingServiceResult<Plan>>;
}

/** Subscription management service. */
export interface ISubscriptionService {
  create(customerId: string, planId: string, options?: { couponCode?: string; quantity?: number }): Promise<BillingServiceResult<Subscription>>;
  getById(subscriptionId: string): Promise<BillingServiceResult<Subscription>>;
  getByCustomerId(customerId: string): Promise<BillingServiceResult<Subscription | null>>;
  list(query?: SubscriptionQuery): Promise<BillingServiceResult<PaginatedResult<Subscription>>>;
  upgrade(subscriptionId: string, newPlanId: string): Promise<BillingServiceResult<Subscription>>;
  downgrade(subscriptionId: string, newPlanId: string): Promise<BillingServiceResult<Subscription>>;
  pause(subscriptionId: string): Promise<BillingServiceResult<Subscription>>;
  resume(subscriptionId: string): Promise<BillingServiceResult<Subscription>>;
  cancel(subscriptionId: string, atPeriodEnd?: boolean): Promise<BillingServiceResult<Subscription>>;
  renew(subscriptionId: string): Promise<BillingServiceResult<Subscription>>;
}

/** Invoice service. */
export interface IInvoiceService {
  generate(subscriptionId: string): Promise<BillingServiceResult<Invoice>>;
  generateOneTime(customerId: string, lineItems: Invoice["lineItems"]): Promise<BillingServiceResult<Invoice>>;
  getById(invoiceId: string): Promise<BillingServiceResult<Invoice>>;
  list(query?: InvoiceQuery): Promise<BillingServiceResult<PaginatedResult<Invoice>>>;
  markPaid(invoiceId: string, paymentId: string): Promise<BillingServiceResult<Invoice>>;
  void(invoiceId: string): Promise<BillingServiceResult<Invoice>>;
  sendReceipt(invoiceId: string): Promise<BillingServiceResult<EmailReceipt>>;
}

/** Payment service. */
export interface IPaymentService {
  processOneTime(customerId: string, amount: import("./common").Money, invoiceId?: string): Promise<BillingServiceResult<Payment>>;
  processRecurring(subscriptionId: string): Promise<BillingServiceResult<Payment>>;
  getById(paymentId: string): Promise<BillingServiceResult<Payment>>;
  list(query?: PaymentQuery): Promise<BillingServiceResult<PaginatedResult<Payment>>>;
}

/** Wallet service. */
export interface IWalletService {
  getOrCreate(customerId: string): Promise<BillingServiceResult<Wallet>>;
  credit(customerId: string, amount: import("./common").Money, description: string): Promise<BillingServiceResult<WalletTransaction>>;
  debit(customerId: string, amount: import("./common").Money, description: string): Promise<BillingServiceResult<WalletTransaction>>;
  hold(customerId: string, amount: import("./common").Money, description: string): Promise<BillingServiceResult<WalletTransaction>>;
  release(customerId: string, amount: import("./common").Money, description: string): Promise<BillingServiceResult<WalletTransaction>>;
  listTransactions(query: WalletTransactionQuery): Promise<BillingServiceResult<PaginatedResult<WalletTransaction>>>;
}

/** Credit service. */
export interface ICreditService {
  getBalance(customerId: string, unit: CreditBalance["unit"]): Promise<BillingServiceResult<CreditBalance>>;
  grant(customerId: string, amount: number, unit: CreditBalance["unit"], description: string): Promise<BillingServiceResult<CreditLedgerEntry>>;
  consume(customerId: string, amount: number, unit: CreditBalance["unit"], description: string): Promise<BillingServiceResult<CreditLedgerEntry>>;
  listLedger(query: CreditLedgerQuery): Promise<BillingServiceResult<PaginatedResult<CreditLedgerEntry>>>;
}

/** Coupon service. */
export interface ICouponService {
  create(input: Omit<Coupon, "id" | "redemptionCount" | "createdAt" | "updatedAt">): Promise<BillingServiceResult<Coupon>>;
  validate(code: string, planTier?: Plan["tier"]): Promise<BillingServiceResult<Coupon>>;
  redeem(code: string, customerId: string, subscriptionId?: string): Promise<BillingServiceResult<Discount>>;
  list(query?: CouponQuery): Promise<BillingServiceResult<PaginatedResult<Coupon>>>;
}

/** Discount service. */
export interface IDiscountService {
  apply(couponId: string, customerId: string, amount: import("./common").Money): Promise<BillingServiceResult<Discount>>;
  calculateDiscount(coupon: Coupon, amount: import("./common").Money): import("./common").Money;
  listBySubscription(subscriptionId: string): Promise<BillingServiceResult<Discount[]>>;
}

/** Trial service. */
export interface ITrialService {
  start(customerId: string, planId: string): Promise<BillingServiceResult<Trial>>;
  convert(trialId: string): Promise<BillingServiceResult<Subscription>>;
  cancel(trialId: string): Promise<BillingServiceResult<Trial>>;
  isEligible(customerId: string): Promise<BillingServiceResult<boolean>>;
}

/** Affiliate service. */
export interface IAffiliateService {
  register(userId: string, code: string): Promise<BillingServiceResult<Affiliate>>;
  recordCommission(affiliateId: string, paymentId: string, referredCustomerId: string): Promise<BillingServiceResult<AffiliateCommission>>;
  list(query?: AffiliateQuery): Promise<BillingServiceResult<PaginatedResult<Affiliate>>>;
}

/** Referral service. */
export interface IReferralService {
  create(referrerId: string, referredCustomerId: string, code: string): Promise<BillingServiceResult<Referral>>;
  reward(referralId: string): Promise<BillingServiceResult<Referral>>;
  listByReferrer(referrerId: string): Promise<BillingServiceResult<Referral[]>>;
}

/** Refund service. */
export interface IRefundService {
  issue(paymentId: string, amount: import("./common").Money, reason?: string): Promise<BillingServiceResult<Refund>>;
  getById(refundId: string): Promise<BillingServiceResult<Refund>>;
  list(query?: RefundQuery): Promise<BillingServiceResult<PaginatedResult<Refund>>>;
}

/** Revenue analytics service. */
export interface IRevenueService {
  getSnapshot(query: RevenueQuery): Promise<BillingServiceResult<RevenueSnapshot>>;
  calculateMrr(): Promise<BillingServiceResult<number>>;
  calculateArr(): Promise<BillingServiceResult<number>>;
}

/** Usage metering service. */
export interface IUsageService {
  record(customerId: string, subscriptionId: string, unit: UsageRecord["unit"], quantity: number, idempotencyKey?: string): Promise<BillingServiceResult<UsageRecord>>;
  getSummary(customerId: string, subscriptionId: string): Promise<BillingServiceResult<UsageSummary>>;
  list(query: UsageQuery): Promise<BillingServiceResult<PaginatedResult<UsageRecord>>>;
}

/** Purchase history service. */
export interface IPurchaseHistoryService {
  record(input: Omit<PurchaseRecord, "id" | "createdAt" | "updatedAt">): Promise<BillingServiceResult<PurchaseRecord>>;
  list(query: PurchaseHistoryQuery): Promise<BillingServiceResult<PaginatedResult<PurchaseRecord>>>;
}

/** License service. */
export interface ILicenseService {
  issue(customerId: string, subscriptionId: string): Promise<BillingServiceResult<License>>;
  activate(licenseKey: string): Promise<BillingServiceResult<License>>;
  revoke(licenseId: string): Promise<BillingServiceResult<License>>;
  list(query?: LicenseQuery): Promise<BillingServiceResult<PaginatedResult<License>>>;
}

/** Seat management service. */
export interface ISeatService {
  assign(subscriptionId: string, userId: string, email: string, role?: Seat["role"]): Promise<BillingServiceResult<Seat>>;
  revoke(seatId: string): Promise<BillingServiceResult<Seat>>;
  list(query: SeatQuery): Promise<BillingServiceResult<PaginatedResult<Seat>>>;
  getAvailableCount(subscriptionId: string): Promise<BillingServiceResult<number>>;
}

/** Family plan service. */
export interface IFamilyPlanService {
  create(ownerId: string, subscriptionId: string, maxMembers: number): Promise<BillingServiceResult<FamilyPlan>>;
  addMember(familyPlanId: string, memberId: string): Promise<BillingServiceResult<FamilyPlan>>;
  removeMember(familyPlanId: string, memberId: string): Promise<BillingServiceResult<FamilyPlan>>;
  getByOwnerId(ownerId: string): Promise<BillingServiceResult<FamilyPlan | null>>;
}

/** Enterprise contract service. */
export interface IEnterpriseContractService {
  create(input: Omit<EnterpriseContract, "id" | "createdAt" | "updatedAt">): Promise<BillingServiceResult<EnterpriseContract>>;
  activate(contractId: string): Promise<BillingServiceResult<EnterpriseContract>>;
  renew(contractId: string): Promise<BillingServiceResult<EnterpriseContract>>;
  terminate(contractId: string): Promise<BillingServiceResult<EnterpriseContract>>;
  getById(contractId: string): Promise<BillingServiceResult<EnterpriseContract>>;
  list(query?: ContractQuery): Promise<BillingServiceResult<PaginatedResult<EnterpriseContract>>>;
}

/** Customer service. */
export interface ICustomerService {
  create(input: Omit<BillingCustomer, "id" | "createdAt" | "updatedAt">): Promise<BillingServiceResult<BillingCustomer>>;
  getByUserId(userId: string): Promise<BillingServiceResult<BillingCustomer | null>>;
  update(customerId: string, patch: Partial<BillingCustomer>): Promise<BillingServiceResult<BillingCustomer>>;
}

/** Subscription engine — lifecycle orchestration. */
export interface ISubscriptionEngine {
  createWithTrial(customerId: string, planId: string, trialDays: number): Promise<BillingServiceResult<Subscription>>;
  changePlan(subscriptionId: string, newPlanId: string, prorate?: boolean): Promise<BillingServiceResult<Subscription>>;
  handleRenewal(subscriptionId: string): Promise<BillingServiceResult<Subscription>>;
  handleExpiration(subscriptionId: string): Promise<BillingServiceResult<Subscription>>;
}

/** Invoice engine — generation and calculation. */
export interface IInvoiceEngine {
  buildFromSubscription(subscription: Subscription, plan: Plan): Promise<BillingServiceResult<Invoice>>;
  applyTaxes(invoice: Invoice): Promise<BillingServiceResult<Invoice>>;
  applyDiscounts(invoice: Invoice, discounts: Discount[]): BillingServiceResult<Invoice>;
  generateInvoiceNumber(): string;
}

/** Coupon engine — validation and calculation. */
export interface ICouponEngine {
  validateCoupon(coupon: Coupon, planTier?: Plan["tier"]): BillingServiceResult<void>;
  computeDiscountAmount(coupon: Coupon, subtotal: import("./common").Money): import("./common").Money;
}

/** Wallet engine — balance operations. */
export interface IWalletEngine {
  computeAvailableBalance(wallet: Wallet): number;
  canDebit(wallet: Wallet, amount: number): boolean;
}

/** Revenue engine — analytics computation. */
export interface IRevenueEngine {
  computeSnapshot(store: IBillingStore, query: RevenueQuery): Promise<RevenueSnapshot>;
  computeMrr(subscriptions: Subscription[], plans: Plan[]): number;
  computeArr(mrr: number): number;
}

/** Usage metering engine. */
export interface IUsageMeteringEngine {
  checkLimit(summary: UsageSummary, unit: UsageRecord["unit"], quantity: number): BillingServiceResult<void>;
  aggregateUsage(records: UsageRecord[]): Partial<Record<UsageRecord["unit"], number>>;
}

/** Top-level billing platform service. */
export interface IBillingPlatformService {
  customer: ICustomerService;
  plan: IPlanService;
  subscription: ISubscriptionService;
  invoice: IInvoiceService;
  payment: IPaymentService;
  wallet: IWalletService;
  credit: ICreditService;
  coupon: ICouponService;
  discount: IDiscountService;
  trial: ITrialService;
  affiliate: IAffiliateService;
  referral: IReferralService;
  refund: IRefundService;
  revenue: IRevenueService;
  usage: IUsageService;
  purchaseHistory: IPurchaseHistoryService;
  license: ILicenseService;
  seat: ISeatService;
  familyPlan: IFamilyPlanService;
  enterpriseContract: IEnterpriseContractService;
}

export type BillingPlatformConfig = {
  defaultCurrency: import("./common").Money["currency"];
  defaultTrialDays: number;
  invoiceNumberPrefix: string;
  supportedProviders: import("./enums").PaymentProvider[];
};

export const DEFAULT_BILLING_PLATFORM_CONFIG: BillingPlatformConfig = {
  defaultCurrency: "USD",
  defaultTrialDays: 14,
  invoiceNumberPrefix: "INV",
  supportedProviders: [
    "stripe",
    "paddle",
    "moyasar",
    "paytabs",
    "stc_pay",
    "apple_pay",
    "google_pay",
    "mada",
    "visa",
    "mastercard",
    "paypal",
  ],
};

export type BillingPlatformDependencies = BillingAdapterDependencies & {
  store?: IBillingStore;
  config?: Partial<BillingPlatformConfig>;
  eventBus?: import("./events").IBillingEventBus;
};

export type PlanFactoryInput = {
  tier: Plan["tier"];
  name: string;
  interval: Plan["interval"];
  priceAmount: number;
  currency?: import("./common").Money["currency"];
  trialDays?: number;
  seatLimit?: number;
  features?: string[];
};
