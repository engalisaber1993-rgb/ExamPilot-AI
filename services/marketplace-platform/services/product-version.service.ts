/**
 * Enterprise Marketplace Platform — product version service.
 */

import type {
  IMarketplaceStore,
  IProductEngine,
  IProductService,
  IProductVersionService,
} from "@/types/marketplace-platform";

import { createProductVersion } from "../factory/marketplace.factory";
import { notFound, nowIso, success } from "../utils/marketplace.utils";

type ProductVersionServiceDeps = {
  store: IMarketplaceStore;
  productEngine: IProductEngine;
  productService: IProductService;
};

export function createProductVersionService(
  deps: ProductVersionServiceDeps
): IProductVersionService {
  const { store, productEngine, productService } = deps;

  return {
    async create(input) {
      const version = createProductVersion(input);
      return success(await store.productVersions.save(version));
    },

    async getById(id) {
      const version = await store.productVersions.findById(id);
      if (!version) return notFound("ProductVersion", id);
      return success(version);
    },

    async listByProduct(productId) {
      return success(await store.productVersions.findByProductId(productId));
    },

    async setCurrent(productId, versionId) {
      const productResult = await productService.getById(productId);
      if (!productResult.success) return productResult;

      const version = await store.productVersions.findById(versionId);
      if (!version || version.productId !== productId) {
        return notFound("ProductVersion", versionId);
      }

      const versions = await store.productVersions.findByProductId(productId);
      for (const v of versions) {
        await store.productVersions.save({
          ...v,
          isCurrent: v.id === versionId,
          updatedAt: nowIso(),
        });
      }

      const merged = productEngine.mergeVersion(productResult.data, version);
      await productService.update(productId, merged);

      return success({ ...version, isCurrent: true });
    },
  };
}
