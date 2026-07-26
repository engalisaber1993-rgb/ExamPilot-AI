/**
 * Enterprise Marketplace Platform — download service.
 */

import type {
  IDownloadService,
  IMarketplaceEventBus,
  IMarketplaceStore,
  IProductService,
} from "@/types/marketplace-platform";
import { MarketplaceEventType } from "@/types/marketplace-platform";

import { createDownloadRecord } from "../factory/marketplace.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/marketplace.utils";

type DownloadServiceDeps = {
  store: IMarketplaceStore;
  productService: IProductService;
  eventBus?: IMarketplaceEventBus;
};

export function createDownloadService(deps: DownloadServiceDeps): IDownloadService {
  const { store, productService, eventBus } = deps;

  return {
    async record(userId, productId, versionId) {
      const productResult = await productService.getById(productId);
      if (!productResult.success) return productResult;

      const record = await store.downloads.save(
        createDownloadRecord(userId, productId, versionId)
      );

      await productService.update(productId, {
        downloadCount: productResult.data.downloadCount + 1,
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.DOWNLOAD_RECORDED,
        timestamp: nowIso(),
        downloadId: record.id,
        productId,
        userId,
      });

      return success(record);
    },

    async list(query) {
      return success(await store.downloads.list(query));
    },
  };
}

void notFound;
