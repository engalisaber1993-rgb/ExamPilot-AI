/**
 * Enterprise Learning Community Platform — reputation engine.
 */

import type { IReputationEngine, ReputationRecord } from "@/types/community-platform";
import { ExpertLevel } from "@/types/community-platform";

import { resolveExpertLevel } from "../utils/community.utils";

export function createReputationEngine(): IReputationEngine {
  return {
    computeScore(breakdown) {
      return Object.values(breakdown).reduce((sum, v) => sum + v, 0);
    },

    computeTrustScore(reputation, flags) {
      let trust = reputation.score;
      if (flags.includes("verified")) trust += 100;
      if (flags.includes("official")) trust += 200;
      if (flags.includes("reported")) trust -= 50;
      return Math.max(0, trust);
    },

    resolveExpertLevel(score, xp) {
      return resolveExpertLevel(score + Math.floor(xp / 10));
    },

    buildBreakdown(events) {
      return { ...events };
    },
  };
}
