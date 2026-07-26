/**
 * Enterprise Billing Platform — Prisma-backed store implementation.
 */

import { PlatformModule } from "@/lib/generated/prisma";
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
  IBillingStore,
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
} from "@/types/billing-platform";
import { paginate } from "@/services/billing-platform/utils/billing.utils";

import { createPrismaEntityCollection, findEntityByLookupKey } from "../base/entity-collection";

const plans = createPrismaEntityCollection<Plan>(
  PlatformModule.BILLING,
  "plan",
  (plan) => ({ status: plan.isActive ? "active" : "inactive" })
);
const planPrices = createPrismaEntityCollection<PlanPrice>(
  PlatformModule.BILLING,
  "plan_price",
  (price) => ({ parentId: price.planId })
);
const subscriptions = createPrismaEntityCollection<Subscription>(
  PlatformModule.BILLING,
  "subscription",
  (subscription) => ({
    ownerId: subscription.customerId,
    status: subscription.status,
  })
);
const invoices = createPrismaEntityCollection<Invoice>(
  PlatformModule.BILLING,
  "invoice",
  (invoice) => ({
    ownerId: invoice.customerId,
    ...(invoice.subscriptionId ? { parentId: invoice.subscriptionId } : {}),
    lookupKey: invoice.number,
    status: invoice.status,
  })
);
const payments = createPrismaEntityCollection<Payment>(
  PlatformModule.BILLING,
  "payment",
  (payment) => ({
    ownerId: payment.customerId,
    ...(payment.invoiceId ? { parentId: payment.invoiceId } : {}),
    status: payment.status,
  })
);
const wallets = createPrismaEntityCollection<Wallet>(
  PlatformModule.BILLING,
  "wallet",
  (wallet) => ({ ownerId: wallet.customerId })
);
const walletTxs = createPrismaEntityCollection<WalletTransaction>(
  PlatformModule.BILLING,
  "wallet_transaction",
  (tx) => ({ parentId: tx.walletId })
);
const creditBalances = createPrismaEntityCollection<CreditBalance>(
  PlatformModule.BILLING,
  "credit_balance",
  (balance) => ({ ownerId: balance.customerId, lookupKey: balance.unit })
);
const creditLedger = createPrismaEntityCollection<CreditLedgerEntry>(
  PlatformModule.BILLING,
  "credit_ledger_entry",
  (entry) => ({ ownerId: entry.customerId })
);
const coupons = createPrismaEntityCollection<Coupon>(
  PlatformModule.BILLING,
  "coupon",
  (coupon) => ({
    lookupKey: coupon.code.toUpperCase(),
    status: coupon.isActive ? "active" : "inactive",
  })
);
const discounts = createPrismaEntityCollection<Discount>(
  PlatformModule.BILLING,
  "discount",
  (discount) =>
    discount.subscriptionId ? { parentId: discount.subscriptionId } : {}
);
const trials = createPrismaEntityCollection<Trial>(
  PlatformModule.BILLING,
  "trial",
  (trial) => ({
    ownerId: trial.customerId,
    parentId: trial.subscriptionId,
  })
);
const affiliates = createPrismaEntityCollection<Affiliate>(
  PlatformModule.BILLING,
  "affiliate",
  (affiliate) => ({
    ownerId: affiliate.userId,
    lookupKey: affiliate.code,
    status: affiliate.isActive ? "active" : "inactive",
  })
);
const affiliateCommissions = createPrismaEntityCollection<AffiliateCommission>(
  PlatformModule.BILLING,
  "affiliate_commission",
  (commission) => ({ parentId: commission.affiliateId })
);
const referrals = createPrismaEntityCollection<Referral>(
  PlatformModule.BILLING,
  "referral",
  (referral) => ({
    ownerId: referral.referrerId,
    parentId: referral.referredCustomerId,
  })
);
const refunds = createPrismaEntityCollection<Refund>(
  PlatformModule.BILLING,
  "refund",
  (refund) => ({
    ownerId: refund.customerId,
    parentId: refund.paymentId,
  })
);
const usageRecords = createPrismaEntityCollection<UsageRecord>(
  PlatformModule.BILLING,
  "usage_record",
  (record) => ({
    ownerId: record.customerId,
    parentId: record.subscriptionId,
  })
);
const purchaseRecords = createPrismaEntityCollection<PurchaseRecord>(
  PlatformModule.BILLING,
  "purchase_record",
  (record) => ({ ownerId: record.customerId })
);
const licenses = createPrismaEntityCollection<License>(
  PlatformModule.BILLING,
  "license",
  (license) => ({
    ownerId: license.customerId,
    parentId: license.subscriptionId,
    lookupKey: license.key,
    status: license.status,
  })
);
const seats = createPrismaEntityCollection<Seat>(
  PlatformModule.BILLING,
  "seat",
  (seat) => ({ parentId: seat.subscriptionId })
);
const familyPlans = createPrismaEntityCollection<FamilyPlan>(
  PlatformModule.BILLING,
  "family_plan",
  (plan) => ({
    ownerId: plan.ownerId,
    parentId: plan.subscriptionId,
  })
);
const contracts = createPrismaEntityCollection<EnterpriseContract>(
  PlatformModule.BILLING,
  "enterprise_contract",
  (contract) => ({
    ownerId: contract.organizationId,
    status: contract.status,
  })
);
const customers = createPrismaEntityCollection<BillingCustomer>(
  PlatformModule.BILLING,
  "billing_customer",
  (customer) => ({ ownerId: customer.userId })
);
const emailReceipts = createPrismaEntityCollection<EmailReceipt>(
  PlatformModule.BILLING,
  "email_receipt",
  (receipt) => ({ parentId: receipt.invoiceId })
);

export const prismaBillingStore: IBillingStore = {
  plans: {
    save: (plan) => plans.save(plan),
    findById: (id) => plans.findById(id),
    findByTier: async (tier, interval) =>
      plans.findOne((plan) => plan.tier === tier && plan.interval === interval),
    list: async (query) => {
      let items = await plans.listAll();
      if (query?.tier) items = items.filter((plan) => plan.tier === query.tier);
      if (query?.interval) items = items.filter((plan) => plan.interval === query.interval);
      if (query?.isActive !== undefined) items = items.filter((plan) => plan.isActive === query.isActive);
      return paginate(items, query);
    },
    delete: (id) => plans.delete(id),
  },

  planPrices: {
    save: (price) => planPrices.save(price),
    findByPlanId: async (planId) => planPrices.filter((price) => price.planId === planId),
  },

  subscriptions: {
    save: (subscription) => subscriptions.save(subscription),
    findById: (id) => subscriptions.findById(id),
    findByCustomerId: async (customerId) =>
      subscriptions.findOne(
        (subscription) =>
          subscription.customerId === customerId &&
          subscription.status !== "canceled" &&
          subscription.status !== "expired"
      ),
    list: async (query) => {
      let items = await subscriptions.listAll();
      if (query?.customerId) items = items.filter((subscription) => subscription.customerId === query.customerId);
      if (query?.planTier) items = items.filter((subscription) => subscription.planTier === query.planTier);
      if (query?.status) items = items.filter((subscription) => subscription.status === query.status);
      return paginate(items, query);
    },
  },

  invoices: {
    save: (invoice) => invoices.save(invoice),
    findById: (id) => invoices.findById(id),
    findByNumber: async (number) =>
      findEntityByLookupKey<Invoice>(PlatformModule.BILLING, "invoice", number),
    list: async (query) => {
      let items = await invoices.listAll();
      if (query?.customerId) items = items.filter((invoice) => invoice.customerId === query.customerId);
      if (query?.subscriptionId) items = items.filter((invoice) => invoice.subscriptionId === query.subscriptionId);
      if (query?.status) items = items.filter((invoice) => invoice.status === query.status);
      return paginate(items, query);
    },
  },

  payments: {
    save: (payment) => payments.save(payment),
    findById: (id) => payments.findById(id),
    list: async (query) => {
      let items = await payments.listAll();
      if (query?.customerId) items = items.filter((payment) => payment.customerId === query.customerId);
      if (query?.invoiceId) items = items.filter((payment) => payment.invoiceId === query.invoiceId);
      if (query?.status) items = items.filter((payment) => payment.status === query.status);
      if (query?.provider) items = items.filter((payment) => payment.provider === query.provider);
      return paginate(items, query);
    },
  },

  wallets: {
    save: (wallet) => wallets.save(wallet),
    findById: (id) => wallets.findById(id),
    findByCustomerId: async (customerId) =>
      wallets.findOne((wallet) => wallet.customerId === customerId),
    saveTransaction: (tx) => walletTxs.save(tx),
    listTransactions: async (query) => {
      const items = await walletTxs.filter((tx) => tx.walletId === query.walletId);
      return paginate(items, query);
    },
  },

  credits: {
    saveBalance: (balance) => creditBalances.save(balance),
    findBalance: async (customerId, unit) =>
      creditBalances.findOne((balance) => balance.customerId === customerId && balance.unit === unit),
    saveLedgerEntry: (entry) => creditLedger.save(entry),
    listLedger: async (query) => {
      let items = await creditLedger.filter((entry) => entry.customerId === query.customerId);
      if (query.unit) items = items.filter((entry) => entry.unit === query.unit);
      return paginate(items, query);
    },
  },

  coupons: {
    save: (coupon) => coupons.save(coupon),
    findById: (id) => coupons.findById(id),
    findByCode: async (code) =>
      findEntityByLookupKey<Coupon>(PlatformModule.BILLING, "coupon", code.toUpperCase()),
    list: async (query) => {
      let items = await coupons.listAll();
      if (query?.code) items = items.filter((coupon) => coupon.code.includes(query.code!));
      if (query?.isActive !== undefined) items = items.filter((coupon) => coupon.isActive === query.isActive);
      return paginate(items, query);
    },
  },

  discounts: {
    save: (discount) => discounts.save(discount),
    findBySubscriptionId: async (subscriptionId) =>
      discounts.filter((discount) => discount.subscriptionId === subscriptionId),
  },

  trials: {
    save: (trial) => trials.save(trial),
    findById: (id) => trials.findById(id),
    findByCustomerId: async (customerId) =>
      trials.findOne((trial) => trial.customerId === customerId && !trial.canceledAt),
    findBySubscriptionId: async (subscriptionId) =>
      trials.findOne((trial) => trial.subscriptionId === subscriptionId),
  },

  affiliates: {
    save: (affiliate) => affiliates.save(affiliate),
    findById: (id) => affiliates.findById(id),
    findByCode: async (code) =>
      findEntityByLookupKey<Affiliate>(PlatformModule.BILLING, "affiliate", code),
    list: async (query) => {
      let items = await affiliates.listAll();
      if (query?.userId) items = items.filter((affiliate) => affiliate.userId === query.userId);
      if (query?.isActive !== undefined) items = items.filter((affiliate) => affiliate.isActive === query.isActive);
      return paginate(items, query);
    },
    saveCommission: (commission) => affiliateCommissions.save(commission),
  },

  referrals: {
    save: (referral) => referrals.save(referral),
    findById: (id) => referrals.findById(id),
    findByReferredCustomerId: async (customerId) =>
      referrals.findOne((referral) => referral.referredCustomerId === customerId),
    findByReferrerId: async (referrerId) =>
      referrals.filter((referral) => referral.referrerId === referrerId),
  },

  refunds: {
    save: (refund) => refunds.save(refund),
    findById: (id) => refunds.findById(id),
    findByPaymentId: async (paymentId) => refunds.filter((refund) => refund.paymentId === paymentId),
    list: async (query) => {
      let items = await refunds.listAll();
      if (query?.customerId) items = items.filter((refund) => refund.customerId === query.customerId);
      if (query?.paymentId) items = items.filter((refund) => refund.paymentId === query.paymentId);
      return paginate(items, query);
    },
  },

  usage: {
    save: (record) => usageRecords.save(record),
    list: async (query) => {
      let items = await usageRecords.filter((record) => record.customerId === query.customerId);
      if (query.subscriptionId) items = items.filter((record) => record.subscriptionId === query.subscriptionId);
      return paginate(items, query);
    },
  },

  purchaseHistory: {
    save: (record) => purchaseRecords.save(record),
    list: async (query) => {
      const items = await purchaseRecords.filter((record) => record.customerId === query.customerId);
      return paginate(items, query);
    },
  },

  licenses: {
    save: (license) => licenses.save(license),
    findById: (id) => licenses.findById(id),
    findByKey: async (key) =>
      findEntityByLookupKey<License>(PlatformModule.BILLING, "license", key),
    list: async (query) => {
      let items = await licenses.listAll();
      if (query?.customerId) items = items.filter((license) => license.customerId === query.customerId);
      if (query?.subscriptionId) items = items.filter((license) => license.subscriptionId === query.subscriptionId);
      if (query?.status) items = items.filter((license) => license.status === query.status);
      return paginate(items, query);
    },
  },

  seats: {
    save: (seat) => seats.save(seat),
    findById: (id) => seats.findById(id),
    listBySubscription: async (subscriptionId) =>
      seats.filter((seat) => seat.subscriptionId === subscriptionId && !seat.revokedAt),
    list: async (query) => {
      const items = await seats.filter((seat) => seat.subscriptionId === query.subscriptionId);
      return paginate(items, query);
    },
    countActive: async (subscriptionId) => {
      const items = await seats.filter(
        (seat) => seat.subscriptionId === subscriptionId && !seat.revokedAt
      );
      return items.length;
    },
  },

  familyPlans: {
    save: (plan) => familyPlans.save(plan),
    findById: (id) => familyPlans.findById(id),
    findByOwnerId: async (ownerId) => familyPlans.findOne((plan) => plan.ownerId === ownerId),
    findBySubscriptionId: async (subscriptionId) =>
      familyPlans.findOne((plan) => plan.subscriptionId === subscriptionId),
  },

  contracts: {
    save: (contract) => contracts.save(contract),
    findById: (id) => contracts.findById(id),
    list: async (query) => {
      let items = await contracts.listAll();
      if (query?.organizationId) items = items.filter((contract) => contract.organizationId === query.organizationId);
      if (query?.status) items = items.filter((contract) => contract.status === query.status);
      return paginate(items, query);
    },
  },

  customers: {
    save: (customer) => customers.save(customer),
    findById: (id) => customers.findById(id),
    findByUserId: async (userId) => customers.findOne((customer) => customer.userId === userId),
  },

  emailReceipts: {
    save: (receipt) => emailReceipts.save(receipt),
    findByInvoiceId: async (invoiceId) =>
      emailReceipts.findOne((receipt) => receipt.invoiceId === invoiceId),
  },
};
