/**
 * Enterprise Learning Workflow Engine — Question Engine adapter.
 */

import type { QuestionAttemptRecord } from "@/types/question-engine";
import type { IQuestionEngineWorkflowAdapter } from "@/types/learning-workflow";

export function createQuestionEngineWorkflowAdapter(): IQuestionEngineWorkflowAdapter {
  return {
    fromAttemptRecords(attempts) {
      if (attempts.length === 0) {
        return {
          totalAttempts: 0,
          correctCount: 0,
          accuracy: 0,
          averageTimeSeconds: 0,
          recentTopicIds: [],
        };
      }

      const correctCount = attempts.filter((a) => a.correct).length;
      const totalTime = attempts.reduce((sum, a) => sum + (a.timeSpentSeconds ?? 0), 0);
      const topicIds = [...new Set(attempts.map((a) => a.topicId).filter(Boolean))] as string[];

      const sorted = [...attempts].sort(
        (a, b) => new Date(b.answeredAt).getTime() - new Date(a.answeredAt).getTime()
      );

      return {
        totalAttempts: attempts.length,
        correctCount,
        accuracy: Math.round((correctCount / attempts.length) * 100),
        averageTimeSeconds: Math.round(totalTime / attempts.length),
        recentTopicIds: topicIds.slice(0, 10),
        lastAttemptAt: sorted[0]?.answeredAt,
      };
    },

    extractWeakTopics(attempts, threshold = 70) {
      const byTopic = new Map<string, { correct: number; total: number }>();
      for (const attempt of attempts) {
        if (!attempt.topicId) continue;
        const entry = byTopic.get(attempt.topicId) ?? { correct: 0, total: 0 };
        entry.total++;
        if (attempt.correct) entry.correct++;
        byTopic.set(attempt.topicId, entry);
      }

      return [...byTopic.entries()]
        .filter(([, stats]) => stats.total >= 3 && (stats.correct / stats.total) * 100 < threshold)
        .map(([topicId]) => topicId);
    },

    extractStrongTopics(attempts, threshold = 85) {
      const byTopic = new Map<string, { correct: number; total: number }>();
      for (const attempt of attempts) {
        if (!attempt.topicId) continue;
        const entry = byTopic.get(attempt.topicId) ?? { correct: 0, total: 0 };
        entry.total++;
        if (attempt.correct) entry.correct++;
        byTopic.set(attempt.topicId, entry);
      }

      return [...byTopic.entries()]
        .filter(([, stats]) => stats.total >= 3 && (stats.correct / stats.total) * 100 >= threshold)
        .map(([topicId]) => topicId);
    },
  };
}

export const questionEngineWorkflowAdapter = createQuestionEngineWorkflowAdapter();
