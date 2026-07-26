/**
 * Enterprise Billing Platform — invoice engine.
 * Generates invoices, applies taxes and discounts.
 */

import type {
  Discount,
  IInvoiceEngine,
  Invoice,
  Plan,
  Subscription,
} from "@/types/billing-platform";
import { InvoiceStatus, TaxStrategy } from "@/types/billing-platform";

import {
  createInvoiceDraft,
  createInvoiceLineItem,
} from "../factory/billing.factory";
import {
  addMoney,
  createMoney,
  generateInvoiceNumber,
  subtractMoney,
  success,
  zeroMoney,
} from "../utils/billing.utils";

type InvoiceEngineDeps = {
  invoiceNumberPrefix?: string;
  taxRate?: number;
};

export function createInvoiceEngine(deps: InvoiceEngineDeps = {}): IInvoiceEngine {
  const prefix = deps.invoiceNumberPrefix ?? "INV";
  const defaultTaxRate = deps.taxRate ?? 0;

  return {
    generateInvoiceNumber(): string {
      return generateInvoiceNumber(prefix);
    },

    async buildFromSubscription(subscription, plan) {
      const lineItem = createInvoiceLineItem(
        `${plan.name} — ${plan.interval}`,
        createMoney(plan.price.amount * subscription.quantity, plan.price.currency),
        subscription.quantity,
        plan.id
      );

      const invoice = createInvoiceDraft(subscription.customerId, [lineItem], {
        subscriptionId: subscription.id,
        prefix,
      });

      invoice.status = InvoiceStatus.OPEN;
      return success(invoice);
    },

    async applyTaxes(invoice) {
      if (defaultTaxRate <= 0) return success(invoice);

      const taxAmount = createMoney(
        invoice.subtotal.amount * defaultTaxRate,
        invoice.currency
      );

      const updated: Invoice = {
        ...invoice,
        taxLines: [
          {
            name: "Sales Tax",
            rate: defaultTaxRate,
            amount: taxAmount,
            strategy: TaxStrategy.EXCLUSIVE,
          },
        ],
        taxTotal: taxAmount,
        total: addMoney(invoice.subtotal, taxAmount),
        amountDue: addMoney(invoice.subtotal, taxAmount),
        updatedAt: new Date().toISOString(),
      };

      return success(updated);
    },

    applyDiscounts(invoice, discounts) {
      const totalDiscount = discounts.reduce(
        (sum, d) => sum + d.amount.amount,
        0
      );

      const discountMoney = createMoney(totalDiscount, invoice.currency);
      const newSubtotal = subtractMoney(invoice.subtotal, discountMoney);
      const newTotal = subtractMoney(invoice.total, discountMoney);

      return success({
        ...invoice,
        discountTotal: discountMoney,
        subtotal: newSubtotal,
        total: newTotal,
        amountDue: subtractMoney(invoice.amountDue, discountMoney),
        updatedAt: new Date().toISOString(),
      });
    },
  };
}
