/**
 * Enterprise Billing Platform — billing events for platform integration.
 */

import type { Money } from "./common";
import { BillingEventType } from "./enums";
import type { PlanTier } from "./enums";

export type BillingEventBase = {
  eventId: string;
  type: BillingEventType;
  timestamp: string;
  customerId: string;
};

export type SubscriptionCreatedEvent = BillingEventBase & {
  type: typeof BillingEventType.SUBSCRIPTION_CREATED;
  subscriptionId: string;
  planTier: PlanTier;
};

export type SubscriptionUpdatedEvent = BillingEventBase & {
  type: typeof BillingEventType.SUBSCRIPTION_UPDATED;
  subscriptionId: string;
  previousStatus?: string;
  newStatus: string;
};

export type PlanChangedEvent = BillingEventBase & {
  type: typeof BillingEventType.PLAN_UPGRADED | typeof BillingEventType.PLAN_DOWNGRADED;
  subscriptionId: string;
  previousTier: PlanTier;
  newTier: PlanTier;
};

export type PaymentSucceededEvent = BillingEventBase & {
  type: typeof BillingEventType.PAYMENT_SUCCEEDED;
  paymentId: string;
  amount: Money;
  invoiceId?: string;
};

export type PaymentFailedEvent = BillingEventBase & {
  type: typeof BillingEventType.PAYMENT_FAILED;
  paymentId: string;
  reason: string;
};

export type InvoiceGeneratedEvent = BillingEventBase & {
  type: typeof BillingEventType.INVOICE_GENERATED;
  invoiceId: string;
  total: Money;
};

export type RefundIssuedEvent = BillingEventBase & {
  type: typeof BillingEventType.REFUND_ISSUED;
  refundId: string;
  paymentId: string;
  amount: Money;
};

export type TrialStartedEvent = BillingEventBase & {
  type: typeof BillingEventType.TRIAL_STARTED;
  trialId: string;
  planTier: PlanTier;
  endDate: string;
};

export type UsageRecordedEvent = BillingEventBase & {
  type: typeof BillingEventType.USAGE_RECORDED;
  usageRecordId: string;
  unit: string;
  quantity: number;
};

export type InvoicePaidEvent = BillingEventBase & {
  type: typeof BillingEventType.INVOICE_PAID;
  invoiceId: string;
  total: Money;
};

export type SubscriptionPausedEvent = BillingEventBase & {
  type: typeof BillingEventType.SUBSCRIPTION_PAUSED;
  subscriptionId: string;
};

export type SubscriptionResumedEvent = BillingEventBase & {
  type: typeof BillingEventType.SUBSCRIPTION_RESUMED;
  subscriptionId: string;
};

export type SubscriptionCanceledEvent = BillingEventBase & {
  type: typeof BillingEventType.SUBSCRIPTION_CANCELED;
  subscriptionId: string;
};

export type BillingEvent =
  | SubscriptionCreatedEvent
  | SubscriptionUpdatedEvent
  | SubscriptionPausedEvent
  | SubscriptionResumedEvent
  | SubscriptionCanceledEvent
  | PlanChangedEvent
  | PaymentSucceededEvent
  | PaymentFailedEvent
  | InvoiceGeneratedEvent
  | InvoicePaidEvent
  | RefundIssuedEvent
  | TrialStartedEvent
  | UsageRecordedEvent
  | BillingEventBase;

export type BillingEventHandler = (event: BillingEvent) => void | Promise<void>;

export interface IBillingEventBus {
  publish(event: BillingEvent): Promise<void>;
  subscribe(type: BillingEventType, handler: BillingEventHandler): () => void;
}
