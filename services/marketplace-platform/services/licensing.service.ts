/**
 * Enterprise Marketplace Platform — licensing service.
 */

import type {
  ILicensingEngine,
  ILicensingService,
  IMarketplaceBillingAdapter,
  IMarketplaceEventBus,
  IMarketplaceStore,
  IProductService,
} from "@/types/marketplace-platform";
import { MarketplaceEventType } from "@/types/marketplace-platform";

import { createMarketplaceLicense } from "../factory/marketplace.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/marketplace.utils";

type LicensingServiceDeps = {
  store: IMarketplaceStore;
  licensingEngine: ILicensingEngine;
  productService: IProductService;
  billingAdapter?: IMarketplaceBillingAdapter;
  eventBus?: IMarketplaceEventBus;
};

export function createLicensingService(deps: LicensingServiceDeps): ILicensingService {
  const { store, licensingEngine, productService, billingAdapter, eventBus } = deps;

  return {
    async issue(userId, productId, organizationId) {
      const productResult = await productService.getById(productId);
      if (!productResult.success) return productResult;

      const product = productResult.data;
      let billingLicenseId: string | undefined;
      let licenseKey = licensingEngine.generateLicenseKey();

      if (billingAdapter) {
        const billingResult = await billingAdapter.issueLicense(userId, product, organizationId);
        if (billingResult.success) {
          billingLicenseId = billingResult.data.billingLicenseId;
          licenseKey = billingResult.data.licenseKey;
        }
      }

      const license = createMarketplaceLicense({
        licenseKey,
        productId,
        userId,
        organizationId,
        licenseType: licensingEngine.resolveLicenseType(product),
        billingLicenseId,
        seatLimit: licensingEngine.computeSeatLimit(product),
        isActive: true,
      });

      const saved = await store.licenses.save(license);

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.LICENSE_ISSUED,
        timestamp: nowIso(),
        licenseId: saved.id,
        productId,
        userId,
      });

      return success(saved);
    },

    async revoke(licenseId) {
      const license = await store.licenses.findById(licenseId);
      if (!license) return notFound("License", licenseId);

      return success(
        await store.licenses.save({
          ...license,
          isActive: false,
        })
      );
    },

    async validate(licenseKey) {
      const license = await store.licenses.findByKey(licenseKey);
      if (!license) return notFound("License", licenseKey);

      const validation = licensingEngine.validateActivation(license);
      if (!validation.success) return validation;

      return success(license);
    },

    async list(query) {
      return success(await store.licenses.list(query));
    },
  };
}
