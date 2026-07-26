/**
 * Enterprise AI Marketplace — seller service.
 */

import type { IEamSellerService, IEamStore } from "@/types/enterprise-ai-marketplace";

import { eamNotFound, eamSuccess, generateEamId, nowIso, zeroMoney } from "../utils/eam.utils";

export function createEamSellerService(store: IEamStore): IEamSellerService {
  return {
    async create(input) {
      const seller = {
        ...input,
        id: generateEamId(),
        followerCount: 0,
        totalProducts: 0,
        totalSales: 0,
        totalRevenue: zeroMoney(),
        averageRating: 0,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      return eamSuccess(await store.sellers.save(seller));
    },
    async update(id, patch) {
      const existing = await store.sellers.findById(id);
      if (!existing) return eamNotFound("Seller", id);
      return eamSuccess(await store.sellers.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },
    async getById(id) {
      const seller = await store.sellers.findById(id);
      return seller ? eamSuccess(seller) : eamNotFound("Seller", id);
    },
    async getBySlug(slug) {
      const seller = await store.sellers.findBySlug(slug);
      return seller ? eamSuccess(seller) : eamNotFound("Seller", slug);
    },
    async list(query) {
      return eamSuccess(await store.sellers.list(query));
    },
  };
}
