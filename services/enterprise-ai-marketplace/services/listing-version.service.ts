/**
 * Enterprise AI Marketplace — listing version service.
 */

import type { IEamListingVersionService, IEamStore } from "@/types/enterprise-ai-marketplace";

import { eamNotFound, eamSuccess, generateEamId, nowIso } from "../utils/eam.utils";

export function createEamListingVersionService(store: IEamStore): IEamListingVersionService {
  return {
    async create(input) {
      const version = {
        ...input,
        id: generateEamId(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      if (version.isCurrent) {
        const existing = await store.listingVersions.findByListingId(version.listingId);
        for (const v of existing) {
          if (v.isCurrent) {
            await store.listingVersions.save({ ...v, isCurrent: false, updatedAt: nowIso() });
          }
        }
      }
      return eamSuccess(await store.listingVersions.save(version));
    },
    async listByListing(listingId) {
      return eamSuccess(await store.listingVersions.findByListingId(listingId));
    },
    async setCurrent(listingId, versionId) {
      const version = await store.listingVersions.findById(versionId);
      if (!version || version.listingId !== listingId) return eamNotFound("Version", versionId);
      const existing = await store.listingVersions.findByListingId(listingId);
      for (const v of existing) {
        await store.listingVersions.save({
          ...v,
          isCurrent: v.id === versionId,
          updatedAt: nowIso(),
        });
      }
      const listing = await store.listings.findById(listingId);
      if (listing) {
        await store.listings.save({ ...listing, currentVersionId: versionId, updatedAt: nowIso() });
      }
      const updated = await store.listingVersions.findById(versionId);
      return updated ? eamSuccess(updated) : eamNotFound("Version", versionId);
    },
  };
}
