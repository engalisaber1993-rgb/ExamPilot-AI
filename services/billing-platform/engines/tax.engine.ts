/**
 * Enterprise Billing Platform — tax calculation engine.
 */

import type { BillingAddress, Money, TaxLine } from "@/types/billing-platform";
import { TaxStrategy } from "@/types/billing-platform";

import { createMoney, success } from "../utils/billing.utils";

/** Regional tax rates — simplified for service layer; production uses tax adapter. */
const REGION_TAX_RATES: Record<string, number> = {
  US: 0.08,
  SA: 0.15,
  AE: 0.05,
  GB: 0.2,
  DE: 0.19,
};

export function createTaxEngine(defaultRate = 0) {
  return {
    calculateTax(amount: Money, billingAddress?: BillingAddress): TaxLine[] {
      if (!billingAddress) return [];

      const rate = REGION_TAX_RATES[billingAddress.country] ?? defaultRate;
      if (rate <= 0) return [];

      const taxAmount = createMoney(amount.amount * rate, amount.currency);

      return [
        {
          name: `Tax (${billingAddress.country})`,
          rate,
          amount: taxAmount,
          strategy: TaxStrategy.EXCLUSIVE,
          jurisdiction: billingAddress.country,
        },
      ];
    },

    computeTaxTotal(taxLines: TaxLine[]): Money {
      const total = taxLines.reduce((sum, line) => sum + line.amount.amount, 0);
      const currency = taxLines[0]?.amount.currency ?? "USD";
      return createMoney(total, currency);
    },
  };
}

export const taxEngine = createTaxEngine();
