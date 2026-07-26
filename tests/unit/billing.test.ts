import { describe, it, expect } from "vitest";
import { createStripePaymentAdapter } from "@/services/billing-platform/adapters/payment/stripe.adapter";
import { createMoyasarPaymentAdapter } from "@/services/billing-platform/adapters/payment/moyasar.adapter";
import { createStubPaymentAdapter } from "@/services/billing-platform/adapters/payment/stub-payment.adapter";
import { PaymentProvider } from "@/types/billing-platform";

describe("Payment Adapters", () => {
  it("stripe adapter reports unavailable without key", () => {
    const adapter = createStripePaymentAdapter();
    const original = process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;
    expect(adapter.isAvailable()).toBe(false);
    if (original) process.env.STRIPE_SECRET_KEY = original;
  });

  it("moyasar adapter reports unavailable without key", () => {
    const adapter = createMoyasarPaymentAdapter();
    const original = process.env.MOYASAR_SECRET_KEY;
    delete process.env.MOYASAR_SECRET_KEY;
    expect(adapter.isAvailable()).toBe(false);
    if (original) process.env.MOYASAR_SECRET_KEY = original;
  });

  it("stub adapter creates payment intents", async () => {
    const adapter = createStubPaymentAdapter(PaymentProvider.STRIPE);
    expect(adapter.isAvailable()).toBe(true);

    const result = await adapter.createPaymentIntent({
      customerId: "cust_test",
      amount: { amount: 99.99, currency: "USD" },
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.clientSecret).toBeTruthy();
    }
  });
});
