/**
 * Enterprise Billing Platform — module barrel export.
 */

export {
  billingPlatformService,
  createBillingPlatformService,
  createPaymentAdapterRegistry,
  paymentAdapterRegistry,
  createBillingEventBus,
  billingEventBus,
  createInMemoryBillingStore,
  prismaBillingStore,
  createDefaultPlanCatalog,
  type BillingPlatformDependencies,
} from "./billing-platform.service";

export { createPlanService } from "./services/plan.service";
export { createCustomerService } from "./services/customer.service";
export { createSubscriptionService } from "./services/subscription.service";
export { createInvoiceService } from "./services/invoice.service";
export { createPaymentService } from "./services/payment.service";
export { createWalletService } from "./services/wallet.service";
export { createCreditService } from "./services/credit.service";
export { createCouponService } from "./services/coupon.service";
export { createDiscountService } from "./services/discount.service";
export { createTrialService } from "./services/trial.service";
export { createAffiliateService } from "./services/affiliate.service";
export { createReferralService } from "./services/referral.service";
export { createRefundService } from "./services/refund.service";
export { createRevenueService } from "./services/revenue.service";
export { createUsageService } from "./services/usage.service";
export { createPurchaseHistoryService } from "./services/purchase-history.service";
export { createLicenseService } from "./services/license.service";
export { createSeatService } from "./services/seat.service";
export { createFamilyPlanService } from "./services/family-plan.service";
export { createEnterpriseContractService } from "./services/enterprise-contract.service";

export { createSubscriptionEngine } from "./engines/subscription.engine";
export { createInvoiceEngine } from "./engines/invoice.engine";
export { createCouponEngine } from "./engines/coupon.engine";
export { createWalletEngine } from "./engines/wallet.engine";
export { createRevenueEngine } from "./engines/revenue.engine";
export { createUsageMeteringEngine } from "./engines/usage-metering.engine";
export { createTaxEngine, taxEngine } from "./engines/tax.engine";

export { createStubPaymentAdapter } from "./adapters/payment/stub-payment.adapter";

export {
  createPlan,
  createPlanFromInput,
  createSubscription,
  createSubscriptionForPlan,
  createCustomer,
  createWallet,
  createInvoiceDraft,
  createInvoiceLineItem,
  createCoupon,
  createTrial,
  createLicense,
  createSeat,
  createPurchaseRecord,
} from "./factory/billing.factory";

export {
  createServiceError,
  success,
  failure,
  generateEntityId,
  generateEventId,
  generateInvoiceNumber,
  generateLicenseKey,
  nowIso,
  paginate,
  notFound,
  validationFailed,
  createMoney,
  addMoney,
  subtractMoney,
  zeroMoney,
  comparePlanTiers,
  computePeriodEnd,
} from "./utils/billing.utils";

export { BillingErrorCode, DEFAULT_BILLING_PLATFORM_CONFIG } from "@/types/billing-platform";
