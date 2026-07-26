/**
 * Enterprise Billing Platform — payment adapter registry.
 * Factory pattern for provider routing — no gateway implementation.
 */

import type {
  IPaymentAdapter,
  IPaymentAdapterRegistry,
  PaymentMethodType,
  PaymentProvider,
} from "@/types/billing-platform";
import { PaymentProvider as PaymentProviderEnum } from "@/types/billing-platform";

import { createStubPaymentAdapter } from "./stub-payment.adapter";
import { createStripePaymentAdapter } from "./stripe.adapter";
import { createMoyasarPaymentAdapter } from "./moyasar.adapter";

const DEFAULT_PROVIDER_ORDER: PaymentProvider[] = [
  PaymentProviderEnum.STRIPE,
  PaymentProviderEnum.PADDLE,
  PaymentProviderEnum.MOYASAR,
  PaymentProviderEnum.PAYTABS,
  PaymentProviderEnum.STC_PAY,
  PaymentProviderEnum.APPLE_PAY,
  PaymentProviderEnum.GOOGLE_PAY,
  PaymentProviderEnum.MADA,
  PaymentProviderEnum.VISA,
  PaymentProviderEnum.MASTERCARD,
  PaymentProviderEnum.PAYPAL,
];

function buildDefaultAdapters(): IPaymentAdapter[] {
  const adapters: IPaymentAdapter[] = [
    createStripePaymentAdapter(),
    createMoyasarPaymentAdapter(),
  ];

  const configuredProviders = new Set(adapters.filter((a) => a.isAvailable()).map((a) => a.providerId));

  for (const provider of DEFAULT_PROVIDER_ORDER) {
    if (!configuredProviders.has(provider)) {
      adapters.push(createStubPaymentAdapter(provider));
    }
  }

  return adapters;
}

export function createPaymentAdapterRegistry(
  adapters: IPaymentAdapter[] = buildDefaultAdapters()
): IPaymentAdapterRegistry {
  const registry = new Map<PaymentProvider, IPaymentAdapter>();

  for (const adapter of adapters) {
    registry.set(adapter.providerId, adapter);
  }

  return {
    register(adapter: IPaymentAdapter): void {
      registry.set(adapter.providerId, adapter);
    },

    unregister(providerId: PaymentProvider): void {
      registry.delete(providerId);
    },

    get(providerId: PaymentProvider): IPaymentAdapter | undefined {
      return registry.get(providerId);
    },

    getDefault(): IPaymentAdapter {
      const stripe = registry.get(PaymentProviderEnum.STRIPE);
      if (stripe?.isAvailable()) return stripe;
      const first = Array.from(registry.values()).find((a) => a.isAvailable());
      if (first) return first;
      return createStubPaymentAdapter(PaymentProviderEnum.STRIPE);
    },

    list(): IPaymentAdapter[] {
      return Array.from(registry.values());
    },

    resolveForMethod(methodType: PaymentMethodType): IPaymentAdapter {
      const capable = Array.from(registry.values()).find(
        (a) => a.isAvailable() && a.supportedMethods.includes(methodType)
      );
      if (capable) return capable;
      return this.getDefault();
    },

    async getHealthAll() {
      return Promise.all(
        Array.from(registry.values()).map(async (adapter) => {
          const health = await adapter.getHealth();
          return {
            providerId: adapter.providerId,
            healthy: health.healthy,
            message: health.message,
          };
        })
      );
    },
  };
}

export const paymentAdapterRegistry = createPaymentAdapterRegistry();
