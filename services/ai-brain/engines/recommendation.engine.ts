/**
 * Recommendation Engine — generates personalized daily study recommendations.
 */

import type {
  BrainConfig,
  CertificationContent,
  DailyRecommendations,
  ProgressAnalysis,
  StudentProfile,
} from "@/types/ai-brain";
import { generateDailyRecommendations } from "../models/recommendation.model";

export const recommendationEngine = {
  generate(
    profile: StudentProfile,
    analysis: ProgressAnalysis,
    content: CertificationContent,
    config: BrainConfig
  ): DailyRecommendations {
    return generateDailyRecommendations({
      profile,
      analysis,
      modules: content.modules,
      config,
    });
  },

  getTopPriority(
    recommendations: DailyRecommendations,
    count = 3
  ) {
    const all = [
      ...recommendations.studyToday,
      ...recommendations.toReview,
      ...recommendations.toPractice,
    ];

    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return all
      .sort(
        (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
      )
      .slice(0, count);
  },
} as const;
