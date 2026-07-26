/**
 * Enterprise Billing Platform — top-level orchestrator service.
 * Dependency injection factory for all billing modules.
 */

import type {
  BillingPlatformDependencies,
  IBillingPlatformService,
} from "@/types/billing-platform";
import { DEFAULT_BILLING_PLATFORM_CONFIG } from "@/types/billing-platform";

import { paymentAdapterRegistry, createPaymentAdapterRegistry } from "./adapters/payment/payment-adapter.registry";
import { billingEventBus, createBillingEventBus } from "./events/billing-event-bus";
import { createCouponEngine } from "./engines/coupon.engine";
import { createInvoiceEngine } from "./engines/invoice.engine";
import { createRevenueEngine } from "./engines/revenue.engine";
import { createSubscriptionEngine } from "./engines/subscription.engine";
import { createUsageMeteringEngine } from "./engines/usage-metering.engine";
import { createWalletEngine } from "./engines/wallet.engine";
import { createDefaultPlanCatalog } from "./factory/billing.factory";
import { createAffiliateService } from "./services/affiliate.service";
import { createCouponService } from "./services/coupon.service";
import { createCreditService } from "./services/credit.service";
import { createCustomerService } from "./services/customer.service";
import { createDiscountService } from "./services/discount.service";
import { createEnterpriseContractService } from "./services/enterprise-contract.service";
import { createFamilyPlanService } from "./services/family-plan.service";
import { createInvoiceService } from "./services/invoice.service";
import { createLicenseService } from "./services/license.service";
import { createPaymentService } from "./services/payment.service";
import { createPlanService } from "./services/plan.service";
import { createPurchaseHistoryService } from "./services/purchase-history.service";
import { createReferralService } from "./services/referral.service";
import { createRefundService } from "./services/refund.service";
import { createRevenueService } from "./services/revenue.service";
import { createSeatService } from "./services/seat.service";
import { createSubscriptionService } from "./services/subscription.service";
import { createTrialService } from "./services/trial.service";
import { createUsageService } from "./services/usage.service";
import { createWalletService } from "./services/wallet.service";
import { createInMemoryBillingStore } from "./store/in-memory-billing.store";
import { prismaBillingStore } from "@/lib/repositories/default-stores";

export type { BillingPlatformDependencies };

async function seedDefaultPlans(store: ReturnType<typeof createInMemoryBillingStore>): Promise<void> {
  const existing = await store.plans.list({ pageSize: 1 });
  if (existing.total > 0) return;

  for (const plan of createDefaultPlanCatalog()) {
    await store.plans.save(plan);
  }
}

export function createBillingPlatformService(
  deps: BillingPlatformDependencies = {}
): IBillingPlatformService {
  const config = { ...DEFAULT_BILLING_PLATFORM_CONFIG, ...deps.config };
  const store = deps.store ?? prismaBillingStore;
  const eventBus = deps.eventBus ?? billingEventBus;
  const paymentRegistry = deps.paymentRegistry ?? paymentAdapterRegistry;

  const couponEngine = createCouponEngine();
  const walletEngine = createWalletEngine();
  const revenueEngine = createRevenueEngine();
  const usageEngine = createUsageMeteringEngine();
  const invoiceEngine = createInvoiceEngine({
    invoiceNumberPrefix: config.invoiceNumberPrefix,
  });

  const subscriptionEngine = createSubscriptionEngine({ store, eventBus });

  const customer = createCustomerService(store);
  const plan = createPlanService(store);
  const subscription = createSubscriptionService({
    store,
    engine: subscriptionEngine,
    paymentRegistry,
    eventBus,
  });
  const invoice = createInvoiceService({ store, engine: invoiceEngine, eventBus });
  const payment = createPaymentService({ store, paymentRegistry, eventBus });
  const wallet = createWalletService({ store, engine: walletEngine });
  const credit = createCreditService(store);
  const coupon = createCouponService({ store, engine: couponEngine });
  const discount = createDiscountService({ store, couponEngine });
  const trial = createTrialService({
    store,
    subscriptionEngine,
    defaultTrialDays: config.defaultTrialDays,
  });
  const affiliate = createAffiliateService(store);
  const referral = createReferralService(store);
  const refund = createRefundService({ store, paymentRegistry, eventBus });
  const revenue = createRevenueService({ store, engine: revenueEngine });
  const usage = createUsageService({ store, engine: usageEngine, eventBus });
  const purchaseHistory = createPurchaseHistoryService(store);
  const license = createLicenseService(store);
  const seat = createSeatService(store);
  const familyPlan = createFamilyPlanService(store);
  const enterpriseContract = createEnterpriseContractService(store);

  void seedDefaultPlans(store);

  return {
    customer,
    plan,
    subscription,
    invoice,
    payment,
    wallet,
    credit,
    coupon,
    discount,
    trial,
    affiliate,
    referral,
    refund,
    revenue,
    usage,
    purchaseHistory,
    license,
    seat,
    familyPlan,
    enterpriseContract,
  };
}

export const billingPlatformService = createBillingPlatformService();

export {
  createPaymentAdapterRegistry,
  paymentAdapterRegistry,
  createBillingEventBus,
  billingEventBus,
  createInMemoryBillingStore,
  prismaBillingStore,
  createDefaultPlanCatalog,
};
