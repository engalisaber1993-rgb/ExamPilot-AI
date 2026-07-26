/**
 * AI Processing Engine — confidence and quality scoring types.
 */

import type { ConfidenceBand, QualityBand } from "./enums";

/** Confidence score for AI-generated outputs (0–1). */
export type ConfidenceScore = {
  value: number;
  band: ConfidenceBand;
  factors?: Array<{ name: string; score: number }>;
};

/** Quality score for processed artifacts (0–100). */
export type QualityScore = {
  value: number;
  band: QualityBand;
  dimensions?: Array<{ name: string; score: number; weight?: number }>;
};

/** Aggregate scoring summary for a processing run. */
export type ProcessingScoreSummary = {
  aggregateConfidence: ConfidenceScore;
  aggregateQuality: QualityScore;
  stageScores: Array<{
    stage: string;
    confidence?: ConfidenceScore;
    quality?: QualityScore;
  }>;
};
