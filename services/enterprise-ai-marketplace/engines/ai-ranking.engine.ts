/**
 * Enterprise AI Marketplace — AI ranking engine.
 * Automatically generates quality, difficulty, readability, coverage,
 * popularity, success scores, tags, keywords, summaries, and previews.
 */

import type { EamAiScoreSnapshot, EamListing } from "@/types/enterprise-ai-marketplace";
import type { IEamAiRankingEngine } from "@/types/enterprise-ai-marketplace";

import { clampScore, nowIso } from "../utils/eam.utils";

const PRODUCT_KIND_WEIGHTS: Record<string, number> = {
  course: 85,
  video_course: 88,
  mock_exam: 90,
  question_bank: 82,
  ai_tutor: 92,
  certification_bundle: 95,
};

const AUDIENCE_MAP: Record<string, string[]> = {
  course: ["beginners", "intermediate learners"],
  mock_exam: ["exam candidates", "advanced learners"],
  ai_tutor: ["self-paced learners", "revision students"],
  flashcards: ["visual learners", "quick revision"],
  study_plan: ["structured learners", "time-constrained students"],
};

export function createEamAiRankingEngine(): IEamAiRankingEngine {
  return {
    computeQualityScore(listing) {
      const base = PRODUCT_KIND_WEIGHTS[listing.productKind] ?? 75;
      const ratingBoost = listing.averageRating * 4;
      const reviewBoost = Math.min(listing.reviewCount * 0.5, 10);
      const officialBoost = listing.isOfficial ? 5 : 0;
      return clampScore(base + ratingBoost + reviewBoost + officialBoost);
    },

    computeDifficultyScore(listing) {
      const kindDifficulty: Record<string, number> = {
        notes: 30,
        flashcards: 35,
        study_guide: 45,
        course: 55,
        mock_exam: 75,
        question_bank: 70,
        ai_tutor: 50,
        certification_bundle: 80,
      };
      return clampScore(kindDifficulty[listing.productKind] ?? 50);
    },

    computeReadabilityScore(listing) {
      const descLen = (listing.description?.length ?? 0) + (listing.shortDescription?.length ?? 0);
      const hasSummary = listing.aiSummary ? 15 : 0;
      const hasPreview = listing.aiPreview ? 10 : 0;
      const descScore = Math.min(descLen / 50, 60);
      return clampScore(descScore + hasSummary + hasPreview + 20);
    },

    computeCoverageScore(listing) {
      const certBoost = listing.certificationIds.length * 8;
      const categoryBoost = listing.categoryIds.length * 5;
      const tagBoost = Math.min(listing.tagIds.length * 2, 20);
      return clampScore(40 + certBoost + categoryBoost + tagBoost);
    },

    computePopularityScore(listing) {
      const downloadWeight = Math.min(listing.downloadCount * 0.3, 30);
      const purchaseWeight = Math.min(listing.purchaseCount * 0.5, 35);
      const wishlistWeight = Math.min(listing.wishlistCount * 0.2, 15);
      const featuredBoost = listing.isFeatured ? 10 : 0;
      return clampScore(downloadWeight + purchaseWeight + wishlistWeight + featuredBoost);
    },

    computeSuccessScore(listing) {
      const quality = this.computeQualityScore(listing);
      const coverage = this.computeCoverageScore(listing);
      const popularity = this.computePopularityScore(listing);
      const ratingFactor = listing.averageRating * 10;
      return clampScore((quality * 0.3 + coverage * 0.25 + popularity * 0.25 + ratingFactor * 0.2));
    },

    generateTags(listing) {
      const tags = new Set<string>([listing.productKind.replace(/_/g, "-")]);
      if (listing.pricingModel === "free") tags.add("free");
      if (listing.isOfficial) tags.add("official");
      if (listing.isFeatured) tags.add("featured");
      listing.certificationIds.forEach((id) => tags.add(`cert-${id.slice(0, 8)}`));
      return [...tags].slice(0, 12);
    },

    generateKeywords(listing) {
      const words = [
        listing.title,
        listing.shortDescription ?? "",
        listing.productKind.replace(/_/g, " "),
        listing.pricingModel.replace(/_/g, " "),
        ...listing.recommendedAudience,
      ];
      return [...new Set(words.join(" ").toLowerCase().split(/\s+/).filter((w) => w.length > 2))].slice(0, 20);
    },

    generateSummary(listing) {
      const kind = listing.productKind.replace(/_/g, " ");
      return `${listing.title} — a ${kind} resource${listing.shortDescription ? `: ${listing.shortDescription}` : " designed for certification exam preparation"}.`;
    },

    generateDescription(listing) {
      return listing.description ?? this.generateSummary(listing);
    },

    generatePreview(listing) {
      const summary = this.generateSummary(listing);
      return summary.length > 200 ? `${summary.slice(0, 197)}...` : summary;
    },

    recommendAudience(listing) {
      return AUDIENCE_MAP[listing.productKind] ?? ["certification candidates", "professional learners"];
    },

    buildSnapshot(listing) {
      return {
        qualityScore: this.computeQualityScore(listing),
        difficultyScore: this.computeDifficultyScore(listing),
        readabilityScore: this.computeReadabilityScore(listing),
        coverageScore: this.computeCoverageScore(listing),
        popularityScore: this.computePopularityScore(listing),
        successScore: this.computeSuccessScore(listing),
        recommendedAudience: this.recommendAudience(listing),
        aiTags: this.generateTags(listing),
        aiKeywords: this.generateKeywords(listing),
        aiSummary: this.generateSummary(listing),
        aiDescription: this.generateDescription(listing),
        aiPreview: this.generatePreview(listing),
      };
    },
  };
}

export function createAiScoreSnapshot(listing: EamListing, engine: IEamAiRankingEngine): EamAiScoreSnapshot {
  const built = engine.buildSnapshot(listing);
  return {
    id: crypto.randomUUID(),
    listingId: listing.id,
    ...built,
    generatedAt: nowIso(),
  };
}
