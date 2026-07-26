/**
 * Enterprise Billing Platform — in-memory store implementation.
 */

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
  PaginatedResult,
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

import { paginate } from "../utils/billing.utils";

function createRepo<T extends { id: string }>() {
  const map = new Map<string, T>();
  return {
    map,
    save(entity: T): Promise<T> {
      map.set(entity.id, { ...entity });
      return Promise.resolve({ ...entity });
    },
    findById(id: string): Promise<T | null> {
      const item = map.get(id);
      return Promise.resolve(item ? { ...item } : null);
    },
    listAll(): T[] {
      return Array.from(map.values());
    },
    delete(id: string): Promise<boolean> {
      return Promise.resolve(map.delete(id));
    },
  };
}

export function createInMemoryBillingStore(): IBillingStore {
  const plans = createRepo<Plan>();
  const planPrices = createRepo<PlanPrice>();
  const subscriptions = createRepo<Subscription>();
  const invoices = createRepo<Invoice>();
  const payments = createRepo<Payment>();
  const wallets = createRepo<Wallet>();
  const walletTxs = createRepo<WalletTransaction>();
  const creditBalances = createRepo<CreditBalance>();
  const creditLedger = createRepo<CreditLedgerEntry>();
  const coupons = createRepo<Coupon>();
  const discounts = createRepo<Discount>();
  const trials = createRepo<Trial>();
  const affiliates = createRepo<Affiliate>();
  const affiliateCommissions = createRepo<AffiliateCommission>();
  const referrals = createRepo<Referral>();
  const refunds = createRepo<Refund>();
  const usageRecords = createRepo<UsageRecord>();
  const purchaseRecords = createRepo<PurchaseRecord>();
  const licenses = createRepo<License>();
  const seats = createRepo<Seat>();
  const familyPlans = createRepo<FamilyPlan>();
  const contracts = createRepo<EnterpriseContract>();
  const customers = createRepo<BillingCustomer>();
  const emailReceipts = createRepo<EmailReceipt>();

  return {
    plans: {
      save: (p) => plans.save(p),
      findById: (id) => plans.findById(id),
      findByTier: async (tier, interval) => {
        const match = plans.listAll().find((p) => p.tier === tier && p.interval === interval);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = plans.listAll();
        if (query?.tier) items = items.filter((p) => p.tier === query.tier);
        if (query?.interval) items = items.filter((p) => p.interval === query.interval);
        if (query?.isActive !== undefined) items = items.filter((p) => p.isActive === query.isActive);
        return paginate(items, query);
      },
      delete: (id) => plans.delete(id),
    },

    planPrices: {
      save: (p) => planPrices.save(p),
      findByPlanId: async (planId) =>
        planPrices.listAll().filter((p) => p.planId === planId),
    },

    subscriptions: {
      save: (s) => subscriptions.save(s),
      findById: (id) => subscriptions.findById(id),
      findByCustomerId: async (customerId) => {
        const match = subscriptions
          .listAll()
          .find((s) => s.customerId === customerId && s.status !== "canceled" && s.status !== "expired");
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = subscriptions.listAll();
        if (query?.customerId) items = items.filter((s) => s.customerId === query.customerId);
        if (query?.planTier) items = items.filter((s) => s.planTier === query.planTier);
        if (query?.status) items = items.filter((s) => s.status === query.status);
        return paginate(items, query);
      },
    },

    invoices: {
      save: (i) => invoices.save(i),
      findById: (id) => invoices.findById(id),
      findByNumber: async (number) => {
        const match = invoices.listAll().find((i) => i.number === number);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = invoices.listAll();
        if (query?.customerId) items = items.filter((i) => i.customerId === query.customerId);
        if (query?.subscriptionId) items = items.filter((i) => i.subscriptionId === query.subscriptionId);
        if (query?.status) items = items.filter((i) => i.status === query.status);
        return paginate(items, query);
      },
    },

    payments: {
      save: (p) => payments.save(p),
      findById: (id) => payments.findById(id),
      list: async (query) => {
        let items = payments.listAll();
        if (query?.customerId) items = items.filter((p) => p.customerId === query.customerId);
        if (query?.invoiceId) items = items.filter((p) => p.invoiceId === query.invoiceId);
        if (query?.status) items = items.filter((p) => p.status === query.status);
        if (query?.provider) items = items.filter((p) => p.provider === query.provider);
        return paginate(items, query);
      },
    },

    wallets: {
      save: (w) => wallets.save(w),
      findById: (id) => wallets.findById(id),
      findByCustomerId: async (customerId) => {
        const match = wallets.listAll().find((w) => w.customerId === customerId);
        return match ? { ...match } : null;
      },
      saveTransaction: (tx) => walletTxs.save(tx),
      listTransactions: async (query) => {
        const items = walletTxs.listAll().filter((tx) => tx.walletId === query.walletId);
        return paginate(items, query);
      },
    },

    credits: {
      saveBalance: (b) => creditBalances.save(b),
      findBalance: async (customerId, unit) => {
        const match = creditBalances.listAll().find((b) => b.customerId === customerId && b.unit === unit);
        return match ? { ...match } : null;
      },
      saveLedgerEntry: (e) => creditLedger.save(e),
      listLedger: async (query) => {
        let items = creditLedger.listAll().filter((e) => e.customerId === query.customerId);
        if (query.unit) items = items.filter((e) => e.unit === query.unit);
        return paginate(items, query);
      },
    },

    coupons: {
      save: (c) => coupons.save(c),
      findById: (id) => coupons.findById(id),
      findByCode: async (code) => {
        const match = coupons.listAll().find((c) => c.code.toUpperCase() === code.toUpperCase());
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = coupons.listAll();
        if (query?.code) items = items.filter((c) => c.code.includes(query.code!));
        if (query?.isActive !== undefined) items = items.filter((c) => c.isActive === query.isActive);
        return paginate(items, query);
      },
    },

    discounts: {
      save: (d) => discounts.save(d),
      findBySubscriptionId: async (subscriptionId) =>
        discounts.listAll().filter((d) => d.subscriptionId === subscriptionId),
    },

    trials: {
      save: (t) => trials.save(t),
      findById: (id) => trials.findById(id),
      findByCustomerId: async (customerId) => {
        const match = trials.listAll().find((t) => t.customerId === customerId && !t.canceledAt);
        return match ? { ...match } : null;
      },
      findBySubscriptionId: async (subscriptionId) => {
        const match = trials.listAll().find((t) => t.subscriptionId === subscriptionId);
        return match ? { ...match } : null;
      },
    },

    affiliates: {
      save: (a) => affiliates.save(a),
      findById: (id) => affiliates.findById(id),
      findByCode: async (code) => {
        const match = affiliates.listAll().find((a) => a.code === code);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = affiliates.listAll();
        if (query?.userId) items = items.filter((a) => a.userId === query.userId);
        if (query?.isActive !== undefined) items = items.filter((a) => a.isActive === query.isActive);
        return paginate(items, query);
      },
      saveCommission: (c) => affiliateCommissions.save(c),
    },

    referrals: {
      save: (r) => referrals.save(r),
      findById: (id) => referrals.findById(id),
      findByReferredCustomerId: async (customerId) => {
        const match = referrals.listAll().find((r) => r.referredCustomerId === customerId);
        return match ? { ...match } : null;
      },
      findByReferrerId: async (referrerId) =>
        referrals.listAll().filter((r) => r.referrerId === referrerId),
    },

    refunds: {
      save: (r) => refunds.save(r),
      findById: (id) => refunds.findById(id),
      findByPaymentId: async (paymentId) =>
        refunds.listAll().filter((r) => r.paymentId === paymentId),
      list: async (query) => {
        let items = refunds.listAll();
        if (query?.customerId) items = items.filter((r) => r.customerId === query.customerId);
        if (query?.paymentId) items = items.filter((r) => r.paymentId === query.paymentId);
        return paginate(items, query);
      },
    },

    usage: {
      save: (r) => usageRecords.save(r),
      list: async (query) => {
        let items = usageRecords.listAll().filter((r) => r.customerId === query.customerId);
        if (query.subscriptionId) items = items.filter((r) => r.subscriptionId === query.subscriptionId);
        return paginate(items, query);
      },
    },

    purchaseHistory: {
      save: (r) => purchaseRecords.save(r),
      list: async (query) => {
        const items = purchaseRecords.listAll().filter((r) => r.customerId === query.customerId);
        return paginate(items, query);
      },
    },

    licenses: {
      save: (l) => licenses.save(l),
      findById: (id) => licenses.findById(id),
      findByKey: async (key) => {
        const match = licenses.listAll().find((l) => l.key === key);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = licenses.listAll();
        if (query?.customerId) items = items.filter((l) => l.customerId === query.customerId);
        if (query?.subscriptionId) items = items.filter((l) => l.subscriptionId === query.subscriptionId);
        if (query?.status) items = items.filter((l) => l.status === query.status);
        return paginate(items, query);
      },
    },

    seats: {
      save: (s) => seats.save(s),
      findById: (id) => seats.findById(id),
      listBySubscription: async (subscriptionId) =>
        seats.listAll().filter((s) => s.subscriptionId === subscriptionId && !s.revokedAt),
      list: async (query) => {
        const items = seats.listAll().filter((s) => s.subscriptionId === query.subscriptionId);
        return paginate(items, query);
      },
      countActive: async (subscriptionId) => {
        return seats.listAll().filter((s) => s.subscriptionId === subscriptionId && !s.revokedAt).length;
      },
    },

    familyPlans: {
      save: (f) => familyPlans.save(f),
      findById: (id) => familyPlans.findById(id),
      findByOwnerId: async (ownerId) => {
        const match = familyPlans.listAll().find((f) => f.ownerId === ownerId);
        return match ? { ...match } : null;
      },
      findBySubscriptionId: async (subscriptionId) => {
        const match = familyPlans.listAll().find((f) => f.subscriptionId === subscriptionId);
        return match ? { ...match } : null;
      },
    },

    contracts: {
      save: (c) => contracts.save(c),
      findById: (id) => contracts.findById(id),
      list: async (query) => {
        let items = contracts.listAll();
        if (query?.organizationId) items = items.filter((c) => c.organizationId === query.organizationId);
        if (query?.status) items = items.filter((c) => c.status === query.status);
        return paginate(items, query);
      },
    },

    customers: {
      save: (c) => customers.save(c),
      findById: (id) => customers.findById(id),
      findByUserId: async (userId) => {
        const match = customers.listAll().find((c) => c.userId === userId);
        return match ? { ...match } : null;
      },
    },

    emailReceipts: {
      save: (r) => emailReceipts.save(r),
      findByInvoiceId: async (invoiceId) => {
        const match = emailReceipts.listAll().find((r) => r.invoiceId === invoiceId);
        return match ? { ...match } : null;
      },
    },
  };
}

export const inMemoryBillingStore = createInMemoryBillingStore();
