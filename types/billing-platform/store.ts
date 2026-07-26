/**
 * Enterprise Billing Platform — persistence store interfaces.
 * In-memory implementation provided; production uses database adapters.
 */

import type { PaginatedResult } from "./common";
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
  PlanPrice,
  PurchaseRecord,
  Referral,
  Refund,
  Seat,
  Subscription,
  Trial,
  UsageRecord,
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
  SeatQuery,
  SubscriptionQuery,
  UsageQuery,
  WalletTransactionQuery,
} from "./queries";

export interface IPlanRepository {
  save(plan: Plan): Promise<Plan>;
  findById(id: string): Promise<Plan | null>;
  findByTier(tier: Plan["tier"], interval: Plan["interval"]): Promise<Plan | null>;
  list(query?: PlanQuery): Promise<PaginatedResult<Plan>>;
  delete(id: string): Promise<boolean>;
}

export interface IPlanPriceRepository {
  save(price: PlanPrice): Promise<PlanPrice>;
  findByPlanId(planId: string): Promise<PlanPrice[]>;
}

export interface ISubscriptionRepository {
  save(subscription: Subscription): Promise<Subscription>;
  findById(id: string): Promise<Subscription | null>;
  findByCustomerId(customerId: string): Promise<Subscription | null>;
  list(query?: SubscriptionQuery): Promise<PaginatedResult<Subscription>>;
}

export interface IInvoiceRepository {
  save(invoice: Invoice): Promise<Invoice>;
  findById(id: string): Promise<Invoice | null>;
  findByNumber(number: string): Promise<Invoice | null>;
  list(query?: InvoiceQuery): Promise<PaginatedResult<Invoice>>;
}

export interface IPaymentRepository {
  save(payment: Payment): Promise<Payment>;
  findById(id: string): Promise<Payment | null>;
  list(query?: PaymentQuery): Promise<PaginatedResult<Payment>>;
}

export interface IWalletRepository {
  save(wallet: Wallet): Promise<Wallet>;
  findById(id: string): Promise<Wallet | null>;
  findByCustomerId(customerId: string): Promise<Wallet | null>;
  saveTransaction(tx: WalletTransaction): Promise<WalletTransaction>;
  listTransactions(query: WalletTransactionQuery): Promise<PaginatedResult<WalletTransaction>>;
}

export interface ICreditRepository {
  saveBalance(balance: CreditBalance): Promise<CreditBalance>;
  findBalance(customerId: string, unit: CreditBalance["unit"]): Promise<CreditBalance | null>;
  saveLedgerEntry(entry: CreditLedgerEntry): Promise<CreditLedgerEntry>;
  listLedger(query: CreditLedgerQuery): Promise<PaginatedResult<CreditLedgerEntry>>;
}

export interface ICouponRepository {
  save(coupon: Coupon): Promise<Coupon>;
  findById(id: string): Promise<Coupon | null>;
  findByCode(code: string): Promise<Coupon | null>;
  list(query?: CouponQuery): Promise<PaginatedResult<Coupon>>;
}

export interface IDiscountRepository {
  save(discount: Discount): Promise<Discount>;
  findBySubscriptionId(subscriptionId: string): Promise<Discount[]>;
}

export interface ITrialRepository {
  save(trial: Trial): Promise<Trial>;
  findById(id: string): Promise<Trial | null>;
  findByCustomerId(customerId: string): Promise<Trial | null>;
  findBySubscriptionId(subscriptionId: string): Promise<Trial | null>;
}

export interface IAffiliateRepository {
  save(affiliate: Affiliate): Promise<Affiliate>;
  findById(id: string): Promise<Affiliate | null>;
  findByCode(code: string): Promise<Affiliate | null>;
  list(query?: AffiliateQuery): Promise<PaginatedResult<Affiliate>>;
  saveCommission(commission: AffiliateCommission): Promise<AffiliateCommission>;
}

export interface IReferralRepository {
  save(referral: Referral): Promise<Referral>;
  findById(id: string): Promise<Referral | null>;
  findByReferredCustomerId(customerId: string): Promise<Referral | null>;
  findByReferrerId(referrerId: string): Promise<Referral[]>;
}

export interface IRefundRepository {
  save(refund: Refund): Promise<Refund>;
  findById(id: string): Promise<Refund | null>;
  findByPaymentId(paymentId: string): Promise<Refund[]>;
  list(query?: RefundQuery): Promise<PaginatedResult<Refund>>;
}

export interface IUsageRepository {
  save(record: UsageRecord): Promise<UsageRecord>;
  list(query: UsageQuery): Promise<PaginatedResult<UsageRecord>>;
}

export interface IPurchaseHistoryRepository {
  save(record: PurchaseRecord): Promise<PurchaseRecord>;
  list(query: PurchaseHistoryQuery): Promise<PaginatedResult<PurchaseRecord>>;
}

export interface ILicenseRepository {
  save(license: License): Promise<License>;
  findById(id: string): Promise<License | null>;
  findByKey(key: string): Promise<License | null>;
  list(query?: LicenseQuery): Promise<PaginatedResult<License>>;
}

export interface ISeatRepository {
  save(seat: Seat): Promise<Seat>;
  findById(id: string): Promise<Seat | null>;
  listBySubscription(subscriptionId: string): Promise<Seat[]>;
  list(query: SeatQuery): Promise<PaginatedResult<Seat>>;
  countActive(subscriptionId: string): Promise<number>;
}

export interface IFamilyPlanRepository {
  save(family: FamilyPlan): Promise<FamilyPlan>;
  findById(id: string): Promise<FamilyPlan | null>;
  findByOwnerId(ownerId: string): Promise<FamilyPlan | null>;
  findBySubscriptionId(subscriptionId: string): Promise<FamilyPlan | null>;
}

export interface IContractRepository {
  save(contract: EnterpriseContract): Promise<EnterpriseContract>;
  findById(id: string): Promise<EnterpriseContract | null>;
  list(query?: ContractQuery): Promise<PaginatedResult<EnterpriseContract>>;
}

export interface ICustomerRepository {
  save(customer: BillingCustomer): Promise<BillingCustomer>;
  findById(id: string): Promise<BillingCustomer | null>;
  findByUserId(userId: string): Promise<BillingCustomer | null>;
}

export interface IEmailReceiptRepository {
  save(receipt: EmailReceipt): Promise<EmailReceipt>;
  findByInvoiceId(invoiceId: string): Promise<EmailReceipt | null>;
}

/** Unified billing store aggregating all repositories. */
export interface IBillingStore {
  plans: IPlanRepository;
  planPrices: IPlanPriceRepository;
  subscriptions: ISubscriptionRepository;
  invoices: IInvoiceRepository;
  payments: IPaymentRepository;
  wallets: IWalletRepository;
  credits: ICreditRepository;
  coupons: ICouponRepository;
  discounts: IDiscountRepository;
  trials: ITrialRepository;
  affiliates: IAffiliateRepository;
  referrals: IReferralRepository;
  refunds: IRefundRepository;
  usage: IUsageRepository;
  purchaseHistory: IPurchaseHistoryRepository;
  licenses: ILicenseRepository;
  seats: ISeatRepository;
  familyPlans: IFamilyPlanRepository;
  contracts: IContractRepository;
  customers: ICustomerRepository;
  emailReceipts: IEmailReceiptRepository;
}
