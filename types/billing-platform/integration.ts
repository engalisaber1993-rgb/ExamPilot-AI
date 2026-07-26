/**
 * Enterprise Billing Platform — payment adapter integration contracts.
 * Adapters define interfaces only — no gateway implementation.
 */

import type { Money, ProviderRef } from "./common";
import type {
  BillingInterval,
  PaymentMethodType,
  PaymentProvider,
  PaymentStatus,
} from "./enums";
import type { BillingServiceResult } from "./result";

/** Payment intent creation input. */
export type CreatePaymentIntentInput = {
  customerId: string;
  amount: Money;
  description?: string;
  metadata?: Record<string, unknown>;
  methodType?: PaymentMethodType;
};

/** Payment intent result from provider. */
export type PaymentIntentResult = {
  providerRef: ProviderRef;
  status: PaymentStatus;
  clientSecret?: string;
  redirectUrl?: string;
};

/** Subscription sync input for provider. */
export type ProviderSubscriptionInput = {
  customerId: string;
  planExternalId: string;
  interval: BillingInterval;
  quantity?: number;
  trialDays?: number;
  metadata?: Record<string, unknown>;
};

/** Provider subscription result. */
export type ProviderSubscriptionResult = {
  providerRef: ProviderRef;
  currentPeriodEnd: string;
  status: string;
};

/** Refund request to provider. */
export type ProviderRefundInput = {
  paymentExternalId: string;
  amount: Money;
  reason?: string;
};

/** Provider refund result. */
export type ProviderRefundResult = {
  providerRef: ProviderRef;
  status: string;
  amount: Money;
};

/** Payment adapter contract — implemented by provider-specific adapters. */
export interface IPaymentAdapter {
  readonly providerId: PaymentProvider;
  readonly supportedMethods: PaymentMethodType[];

  isAvailable(): boolean;

  createPaymentIntent(
    input: CreatePaymentIntentInput
  ): Promise<BillingServiceResult<PaymentIntentResult>>;

  capturePayment(
    externalPaymentId: string
  ): Promise<BillingServiceResult<PaymentIntentResult>>;

  cancelPayment(
    externalPaymentId: string
  ): Promise<BillingServiceResult<void>>;

  createSubscription(
    input: ProviderSubscriptionInput
  ): Promise<BillingServiceResult<ProviderSubscriptionResult>>;

  cancelSubscription(
    externalSubscriptionId: string,
    atPeriodEnd?: boolean
  ): Promise<BillingServiceResult<void>>;

  pauseSubscription(
    externalSubscriptionId: string
  ): Promise<BillingServiceResult<void>>;

  resumeSubscription(
    externalSubscriptionId: string
  ): Promise<BillingServiceResult<void>>;

  issueRefund(
    input: ProviderRefundInput
  ): Promise<BillingServiceResult<ProviderRefundResult>>;

  getHealth(): Promise<{ healthy: boolean; latencyMs?: number; message?: string }>;
}

/** Payment adapter registry contract. */
export interface IPaymentAdapterRegistry {
  register(adapter: IPaymentAdapter): void;
  unregister(providerId: PaymentProvider): void;
  get(providerId: PaymentProvider): IPaymentAdapter | undefined;
  getDefault(): IPaymentAdapter;
  list(): IPaymentAdapter[];
  resolveForMethod(methodType: PaymentMethodType): IPaymentAdapter;
  getHealthAll(): Promise<
    Array<{ providerId: PaymentProvider; healthy: boolean; message?: string }>
  >;
}

/** Email receipt adapter — interface only, no sending logic. */
export interface IEmailReceiptAdapter {
  buildReceiptPayload(
    invoiceId: string,
    customerEmail: string
  ): Promise<BillingServiceResult<{ subject: string; body: string }>>;
}

/** Tax calculation adapter. */
export interface ITaxAdapter {
  calculateTax(input: {
    amount: Money;
    billingAddress: import("./common").BillingAddress;
    lineItems?: Array<{ description: string; amount: Money }>;
  }): Promise<BillingServiceResult<import("./common").TaxLine[]>>;
}

/** Platform integration adapter for billing events. */
export interface IBillingPlatformAdapter {
  emitSubscriptionChanged(event: {
    customerId: string;
    subscriptionId: string;
    previousTier?: import("./enums").PlanTier;
    newTier: import("./enums").PlanTier;
  }): Promise<void>;

  emitPaymentCompleted(event: {
    customerId: string;
    paymentId: string;
    amount: Money;
  }): Promise<void>;
}

export type BillingAdapterDependencies = {
  paymentRegistry?: IPaymentAdapterRegistry;
  emailReceipt?: IEmailReceiptAdapter;
  tax?: ITaxAdapter;
  platform?: IBillingPlatformAdapter;
};
