/**
 * Enterprise Billing Platform — invoice service.
 */

import type {
  IBillingStore,
  IInvoiceEngine,
  IInvoiceService,
} from "@/types/billing-platform";
import { BillingErrorCode, BillingEventType, InvoiceStatus } from "@/types/billing-platform";

import { createInvoiceDraft } from "../factory/billing.factory";
import type { createBillingEventBus } from "../events/billing-event-bus";
import {
  createServiceError,
  failure,
  generateEntityId,
  generateEventId,
  notFound,
  nowIso,
  success,
  zeroMoney,
} from "../utils/billing.utils";

type InvoiceServiceDeps = {
  store: IBillingStore;
  engine: IInvoiceEngine;
  eventBus?: ReturnType<typeof createBillingEventBus>;
};

export function createInvoiceService(deps: InvoiceServiceDeps): IInvoiceService {
  const { store, engine, eventBus } = deps;

  return {
    async generate(subscriptionId) {
      const subscription = await store.subscriptions.findById(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const plan = await store.plans.findById(subscription.planId);
      if (!plan) return notFound("Plan", subscription.planId);

      const buildResult = await engine.buildFromSubscription(subscription, plan);
      if (!buildResult.success) return buildResult;

      const discounts = await store.discounts.findBySubscriptionId(subscriptionId);
      const withDiscounts = engine.applyDiscounts(buildResult.data, discounts);
      if (!withDiscounts.success) return withDiscounts;

      const withTaxes = await engine.applyTaxes(withDiscounts.data);
      if (!withTaxes.success) return withTaxes;

      const saved = await store.invoices.save({ ...withTaxes.data, status: InvoiceStatus.OPEN });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.INVOICE_GENERATED,
        timestamp: nowIso(),
        customerId: subscription.customerId,
        invoiceId: saved.id,
        total: saved.total,
      });

      return success(saved);
    },

    async generateOneTime(customerId, lineItems) {
      const invoice = createInvoiceDraft(customerId, lineItems);
      const withTaxes = await engine.applyTaxes({ ...invoice, status: InvoiceStatus.OPEN });
      if (!withTaxes.success) return withTaxes;
      return success(await store.invoices.save(withTaxes.data));
    },

    async getById(invoiceId) {
      const invoice = await store.invoices.findById(invoiceId);
      if (!invoice) return notFound("Invoice", invoiceId);
      return success(invoice);
    },

    async list(query) {
      return success(await store.invoices.list(query));
    },

    async markPaid(invoiceId, paymentId) {
      const invoice = await store.invoices.findById(invoiceId);
      if (!invoice) return notFound("Invoice", invoiceId);
      if (invoice.status === InvoiceStatus.PAID) {
        return failure(createServiceError(BillingErrorCode.INVOICE_ALREADY_PAID, "Invoice already paid"));
      }

      const updated = await store.invoices.save({
        ...invoice,
        status: InvoiceStatus.PAID,
        amountPaid: invoice.total,
        amountDue: zeroMoney(invoice.currency),
        paidAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.INVOICE_PAID,
        timestamp: nowIso(),
        customerId: invoice.customerId,
        invoiceId,
        total: updated.total,
      });

      return success(updated);
    },

    async void(invoiceId) {
      const invoice = await store.invoices.findById(invoiceId);
      if (!invoice) return notFound("Invoice", invoiceId);

      return success(
        await store.invoices.save({
          ...invoice,
          status: InvoiceStatus.VOID,
          updatedAt: nowIso(),
        })
      );
    },

    async sendReceipt(invoiceId) {
      const invoice = await store.invoices.findById(invoiceId);
      if (!invoice) return notFound("Invoice", invoiceId);

      const customer = await store.customers.findById(invoice.customerId);
      const now = nowIso();

      const receipt = await store.emailReceipts.save({
        id: generateEntityId(),
        customerId: invoice.customerId,
        invoiceId,
        recipientEmail: customer?.email ?? "unknown@exampilot.ai",
        subject: `Receipt for Invoice ${invoice.number}`,
        sentAt: now,
        createdAt: now,
        updatedAt: now,
      });

      return success(receipt);
    },
  };
}
