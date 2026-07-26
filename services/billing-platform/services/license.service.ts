/**
 * Enterprise Billing Platform — license service.
 */

import type { IBillingStore, ILicenseService } from "@/types/billing-platform";
import { LicenseStatus } from "@/types/billing-platform";

import { createLicense } from "../factory/billing.factory";
import { notFound, nowIso, success } from "../utils/billing.utils";

export function createLicenseService(store: IBillingStore): ILicenseService {
  return {
    async issue(customerId, subscriptionId) {
      const subscription = await store.subscriptions.findById(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const plan = await store.plans.findById(subscription.planId);
      const license = createLicense(
        customerId,
        subscriptionId,
        subscription.planTier,
        plan?.seatLimit ?? 1
      );

      return success(await store.licenses.save(license));
    },

    async activate(licenseKey) {
      const license = await store.licenses.findByKey(licenseKey);
      if (!license) return notFound("License", licenseKey);

      if (license.status !== LicenseStatus.ACTIVE) {
        return notFound("License", licenseKey);
      }

      return success(
        await store.licenses.save({
          ...license,
          activatedSeats: license.activatedSeats + 1,
          updatedAt: nowIso(),
        })
      );
    },

    async revoke(licenseId) {
      const license = await store.licenses.findById(licenseId);
      if (!license) return notFound("License", licenseId);

      return success(
        await store.licenses.save({
          ...license,
          status: LicenseStatus.REVOKED,
          updatedAt: nowIso(),
        })
      );
    },

    async list(query) {
      return success(await store.licenses.list(query));
    },
  };
}
