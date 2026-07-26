/**
 * Enterprise AI Marketplace — AI ranking service.
 */

import type {
  IEamAiRankingEngine,
  IEamAiRankingService,
  IEamEventBus,
  IEamStore,
} from "@/types/enterprise-ai-marketplace";
import { EamEventType } from "@/types/enterprise-ai-marketplace";

import { createAiScoreSnapshot } from "../engines/ai-ranking.engine";
import { eamNotFound, eamSuccess, generateEamId, nowIso } from "../utils/eam.utils";

type AiRankingServiceDeps = {
  store: IEamStore;
  aiRankingEngine: IEamAiRankingEngine;
  eventBus?: IEamEventBus;
};

export function createEamAiRankingService(deps: AiRankingServiceDeps): IEamAiRankingService {
  const { store, aiRankingEngine, eventBus } = deps;

  return {
    async generateScores(listingId) {
      const listing = await store.listings.findById(listingId);
      if (!listing) return eamNotFound("Listing", listingId);
      const snapshot = createAiScoreSnapshot(listing, aiRankingEngine);
      const saved = await store.aiScores.save(snapshot);
      await this.applyScores(listingId, saved);
      await eventBus?.publish({
        eventId: generateEamId(),
        type: EamEventType.AI_SCORES_GENERATED,
        timestamp: nowIso(),
        listingId,
      });
      return eamSuccess(saved);
    },
    async getLatestScores(listingId) {
      return eamSuccess(await store.aiScores.findLatest(listingId));
    },
    async applyScores(listingId, snapshot) {
      const listing = await store.listings.findById(listingId);
      if (!listing) return eamNotFound("Listing", listingId);
      const updated = await store.listings.save({
        ...listing,
        qualityScore: snapshot.qualityScore,
        difficultyScore: snapshot.difficultyScore,
        readabilityScore: snapshot.readabilityScore,
        coverageScore: snapshot.coverageScore,
        popularityScore: snapshot.popularityScore,
        successScore: snapshot.successScore,
        aiTags: snapshot.aiTags,
        aiKeywords: snapshot.aiKeywords,
        aiSummary: snapshot.aiSummary,
        aiDescription: snapshot.aiDescription,
        aiPreview: snapshot.aiPreview,
        recommendedAudience: snapshot.recommendedAudience,
        updatedAt: nowIso(),
      });
      await store.searchIndex.save({
        id: listingId,
        listingId,
        title: updated.title,
        description: updated.description,
        productKind: updated.productKind,
        sellerId: updated.sellerId,
        categoryIds: updated.categoryIds,
        tagIds: updated.tagIds,
        keywords: updated.aiKeywords,
        aiTags: updated.aiTags,
        status: updated.status,
        qualityScore: updated.qualityScore,
        popularityScore: updated.popularityScore,
        successScore: updated.successScore,
        averageRating: updated.averageRating,
        priceCents: Math.round(updated.price.amount * 100),
        publishedAt: updated.publishedAt,
      });
      return eamSuccess(updated);
    },
  };
}
