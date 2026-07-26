/**
 * AI Processing Engine — quality scoring service.
 */

import type {
  AiStageResult,
  IQualityScoringService,
  ProcessingScoreSummary,
} from "@/types/ai-processing-engine";
import {
  confidenceBand,
  qualityBand,
  stubConfidence,
  stubQuality,
} from "./utils/ai-processing.utils";

export function createQualityScoringService(): IQualityScoringService {
  return {
    scoreStage(stage) {
      const confidence = stage.confidence ?? stubConfidence(stage.success ? 0.6 : 0.2);
      const quality = stage.quality ?? stubQuality(stage.success ? 55 : 20);
      return { stage: stage.stage, confidence, quality };
    },

    aggregate(stages) {
      const stageScores = stages.map((s) => this.scoreStage(s));

      const avgConfidence =
        stageScores.reduce((sum, s) => sum + (s.confidence?.value ?? 0), 0) /
        Math.max(stageScores.length, 1);

      const avgQuality =
        stageScores.reduce((sum, s) => sum + (s.quality?.value ?? 0), 0) /
        Math.max(stageScores.length, 1);

      const summary: ProcessingScoreSummary = {
        aggregateConfidence: {
          value: avgConfidence,
          band: confidenceBand(avgConfidence),
        },
        aggregateQuality: {
          value: avgQuality,
          band: qualityBand(avgQuality),
        },
        stageScores,
      };

      return summary;
    },
  };
}

export const qualityScoringService = createQualityScoringService();
