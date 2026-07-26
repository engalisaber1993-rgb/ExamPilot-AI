/**
 * Enterprise Question Engine — Analytics engine.
 */

import type {
  AnalyticsQuery,
  IAnalyticsEngine,
  IUserInteractionStore,
  QuestionAttemptRecord,
  ReadinessInput,
  TopicAnalytics,
  UserAnalytics,
  QuestionServiceResult,
} from "@/types/question-engine";
import { prismaUserInteractionStore } from "@/lib/repositories/default-stores";
import { success } from "./utils/question.utils";

export function createAnalyticsEngine(
  store: IUserInteractionStore = prismaUserInteractionStore
): IAnalyticsEngine {
  return {
    recordAttempt: (attempt) => store.saveAttempt(attempt),

    async getUserAnalytics(query) {
      const attempts = await store.listAttempts(query.userId);
      if (!attempts.success) return attempts as QuestionServiceResult<UserAnalytics>;

      const filtered = filterAttempts(attempts.data, query);
      const analytics = computeAnalytics(query.userId, filtered, query);
      await store.saveAnalytics(analytics);
      return success(analytics);
    },

    async assessReadiness(input) {
      const analytics = await createAnalyticsEngine(store).getUserAnalytics({
        userId: input.userId,
        certificationId: input.certificationId,
        programId: input.programId,
      });
      if (!analytics.success) return analytics as QuestionServiceResult<import("@/types/question-engine").ReadinessAssessment>;

      const readinessScore = analytics.data.readinessScore;
      const passPrediction = analytics.data.passPrediction;

      return success({
        userId: input.userId,
        readinessScore,
        passPrediction,
        confidenceLevel: readinessScore >= 75 ? "high" : readinessScore >= 50 ? "medium" : "low",
        weakAreas: analytics.data.weakTopics.map((t) => t.topicId),
        recommendedStudyHours: Math.max(0, Math.round((100 - readinessScore) / 5)),
        factors: [
          { name: "accuracy", score: analytics.data.overallAccuracy, weight: 0.4, description: "Overall answer accuracy" },
          { name: "coverage", score: Math.min(analytics.data.totalQuestionsAnswered / 10, 100), weight: 0.3, description: "Question coverage" },
          { name: "consistency", score: analytics.data.currentStreak * 10, weight: 0.3, description: "Study consistency" },
        ],
      });
    },

    async getWeakTopics(userId, certificationId) {
      const analytics = await createAnalyticsEngine(store).getUserAnalytics({ userId, certificationId });
      if (!analytics.success) return analytics as QuestionServiceResult<TopicAnalytics[]>;
      return success(analytics.data.weakTopics);
    },

    async getStrongTopics(userId, certificationId) {
      const analytics = await createAnalyticsEngine(store).getUserAnalytics({ userId, certificationId });
      if (!analytics.success) return analytics as QuestionServiceResult<TopicAnalytics[]>;
      return success(analytics.data.strongTopics);
    },

    async getLearningTrend(userId, period) {
      const analytics = await createAnalyticsEngine(store).getUserAnalytics({ userId, period });
      if (!analytics.success) return analytics as QuestionServiceResult<import("@/types/question-engine").LearningTrendPoint[]>;
      return success(analytics.data.learningTrend);
    },
  };
}

function filterAttempts(attempts: QuestionAttemptRecord[], query: AnalyticsQuery) {
  return attempts.filter((a) => {
    if (query.certificationId && a.certificationId !== query.certificationId) return false;
    if (query.topicIds?.length && a.topicId && !query.topicIds.includes(a.topicId)) return false;
    if (query.domainIds?.length && a.domainId && !query.domainIds.includes(a.domainId)) return false;
    if (query.fromDate && a.answeredAt < query.fromDate) return false;
    if (query.toDate && a.answeredAt > query.toDate) return false;
    return true;
  });
}

function computeAnalytics(
  userId: string,
  attempts: QuestionAttemptRecord[],
  query: AnalyticsQuery
): UserAnalytics {
  const total = attempts.length;
  const correct = attempts.filter((a) => a.correct).length;
  const overallAccuracy = total > 0 ? (correct / total) * 100 : 0;
  const averageTimePerQuestion =
    total > 0 ? attempts.reduce((s, a) => s + a.timeSpentSeconds, 0) / total : 0;

  const topicMap = new Map<string, { answered: number; correct: number; time: number }>();
  for (const a of attempts) {
    const key = a.topicId ?? "unknown";
    const entry = topicMap.get(key) ?? { answered: 0, correct: 0, time: 0 };
    entry.answered++;
    if (a.correct) entry.correct++;
    entry.time += a.timeSpentSeconds;
    topicMap.set(key, entry);
  }

  const topicAnalytics: TopicAnalytics[] = Array.from(topicMap.entries()).map(([topicId, stats]) => ({
    topicId,
    questionsAnswered: stats.answered,
    correctCount: stats.correct,
    accuracy: stats.answered > 0 ? (stats.correct / stats.answered) * 100 : 0,
    averageTimeSeconds: stats.answered > 0 ? stats.time / stats.answered : 0,
    mastery: stats.answered > 0 ? (stats.correct / stats.answered) * 100 : 0,
    trend: "stable" as const,
  }));

  const weakTopics = [...topicAnalytics]
    .filter((t) => t.questionsAnswered >= 3)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);

  const strongTopics = [...topicAnalytics]
    .filter((t) => t.questionsAnswered >= 3)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 5);

  const readinessScore = Math.round(overallAccuracy * 0.6 + Math.min(total / 50, 1) * 40);
  const passPrediction = Math.min(99, Math.round(readinessScore * 0.95));

  const learningTrend = buildTrend(attempts);

  return {
    userId,
    certificationId: query.certificationId,
    programId: query.programId,
    overallAccuracy,
    averageSpeedSeconds: averageTimePerQuestion,
    weakTopics,
    strongTopics,
    passPrediction,
    readinessScore,
    averageTimePerQuestion,
    learningTrend,
    dailyProgress: [],
    weeklyProgress: [],
    monthlyProgress: [],
    totalQuestionsAnswered: total,
    totalStudyMinutes: Math.round(attempts.reduce((s, a) => s + a.timeSpentSeconds, 0) / 60),
    currentStreak: computeStreak(attempts),
  };
}

function buildTrend(attempts: QuestionAttemptRecord[]) {
  const byDate = new Map<string, { answered: number; correct: number; time: number }>();
  for (const a of attempts) {
    const date = a.answeredAt.slice(0, 10);
    const entry = byDate.get(date) ?? { answered: 0, correct: 0, time: 0 };
    entry.answered++;
    if (a.correct) entry.correct++;
    entry.time += a.timeSpentSeconds;
    byDate.set(date, entry);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, stats]) => ({
      date,
      questionsAnswered: stats.answered,
      accuracy: stats.answered > 0 ? (stats.correct / stats.answered) * 100 : 0,
      studyMinutes: Math.round(stats.time / 60),
    }));
}

function computeStreak(attempts: QuestionAttemptRecord[]): number {
  const dates = new Set(attempts.map((a) => a.answeredAt.slice(0, 10)));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (dates.has(key)) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export const analyticsEngine = createAnalyticsEngine();
