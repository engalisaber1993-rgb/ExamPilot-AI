/**
 * Recommendation model — generates personalized study recommendations.
 * Rule-based today; designed for LLM augmentation in Phase 2.
 */

import type {
  BrainConfig,
  ContentModule,
  DailyRecommendations,
  DomainAnalysis,
  ProgressAnalysis,
  StudentProfile,
  StudyRecommendation,
  TopicProgress,
} from "@/types/ai-brain";
import { ROUTES } from "@/constants/routes";
import { addDays, daysUntil, formatDuration, toISODate } from "../utils/date.utils";
import { generateId, topN } from "../utils/math.utils";

type RecommendationBuilderInput = {
  profile: StudentProfile;
  analysis: ProgressAnalysis;
  modules: ContentModule[];
  config: BrainConfig;
};

export function generateDailyRecommendations(
  input: RecommendationBuilderInput
): DailyRecommendations {
  const { profile, analysis, config } = input;
  const now = new Date();
  const daysLeft = daysUntil(profile.targetExamDate);

  const studyToday = buildStudyTodayRecs(profile, analysis, config);
  const toReview = buildReviewRecs(analysis, config);
  const toPractice = buildPracticeRecs(analysis, config);

  const allRecs = [...studyToday, ...toReview, ...toPractice];
  const totalEstimatedMinutes = Math.min(
    allRecs.reduce((sum, r) => sum + r.estimatedMinutes, 0),
    profile.dailyAvailableMinutes
  );

  const suggestedMockExamDate = suggestMockExamDate(
    analysis.snapshot.overallMastery,
    daysLeft,
    analysis.snapshot.mockExamsCompleted
  );

  return {
    generatedAt: now.toISOString(),
    certificationId: profile.targetCertificationId,
    studyToday: topN(studyToday, config.maxRecommendations),
    toReview: topN(toReview, 3),
    toPractice: topN(toPractice, 3),
    totalEstimatedMinutes,
    suggestedMockExamDate,
    summary: buildRecommendationSummary(studyToday, toReview, toPractice, totalEstimatedMinutes),
  };
}

function buildStudyTodayRecs(
  profile: StudentProfile,
  analysis: ProgressAnalysis,
  config: BrainConfig
): StudyRecommendation[] {
  const recs: StudyRecommendation[] = [];
  const expiresAt = new Date();
  expiresAt.setHours(23, 59, 59, 999);

  const weakestDomain = analysis.weakDomains[0];
  if (weakestDomain) {
    const weakestTopic = analysis.snapshot.topics
      .filter((t) => t.domainId === weakestDomain.domainId)
      .sort((a, b) => a.mastery - b.mastery)[0];

    if (weakestTopic) {
      recs.push(
        createRecommendation({
          category: "study_today",
          priority: "critical",
          title: `Focus: ${weakestTopic.topicName}`,
          description: `${weakestTopic.mastery}% mastery in ${weakestTopic.domainName}. Targeted practice can improve scores quickly.`,
          rationale: `Weakest topic in your weakest domain (${weakestDomain.mastery}% domain mastery).`,
          topicId: weakestTopic.topicId,
          domainId: weakestTopic.domainId,
          contentType: "practice",
          estimatedMinutes: config.defaultSessionMinutes,
          estimatedImpact: `+${estimateImpact(weakestTopic.mastery)} readiness points`,
          actionLabel: "Start practice",
          actionHref: ROUTES.practice,
          expiresAt: expiresAt.toISOString(),
          confidence: weakestTopic.questionsAnswered > 20 ? "high" : "moderate",
        })
      );
    }
  }

  const sessionMinutes = Math.min(
    config.defaultSessionMinutes,
    Math.floor(profile.dailyAvailableMinutes / 2)
  );

  if (analysis.forgottenTopics.length > 0) {
    const topic = analysis.forgottenTopics[0]!;
    recs.push(
      createRecommendation({
        category: "study_today",
        priority: "high",
        title: `Refresh: ${topic.topicName}`,
        description: `Not studied in ${topic.daysSinceLastStudy} days. Spaced review prevents knowledge decay.`,
        rationale: "Forgotten topic detected by spaced repetition analysis.",
        topicId: topic.topicId,
        domainId: topic.domainId,
        contentType: "review",
        estimatedMinutes: sessionMinutes,
        estimatedImpact: "Prevent mastery decay",
        actionLabel: "Review now",
        actionHref: ROUTES.study,
        expiresAt: expiresAt.toISOString(),
        confidence: "high",
      })
    );
  }

  return recs;
}

function buildReviewRecs(
  analysis: ProgressAnalysis,
  config: BrainConfig
): StudyRecommendation[] {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 3);

  return analysis.forgottenTopics.slice(0, 3).map((topic) =>
    createRecommendation({
      category: "review",
      priority: topic.mastery < 50 ? "high" : "medium",
      title: `Review ${topic.topicName}`,
      description: `${topic.daysSinceLastStudy} days since last study. Current mastery: ${topic.mastery}%.`,
      rationale: "Topic flagged for spaced repetition review.",
      topicId: topic.topicId,
      domainId: topic.domainId,
      contentType: "flashcard",
      estimatedMinutes: 15,
      estimatedImpact: "Restore retention",
      actionLabel: "Open flashcards",
      actionHref: ROUTES.flashcards,
      expiresAt: expiresAt.toISOString(),
      confidence: "moderate",
    })
  );
}

function buildPracticeRecs(
  analysis: ProgressAnalysis,
  config: BrainConfig
): StudyRecommendation[] {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const weakTopics = analysis.snapshot.topics
    .filter((t) => t.mastery < config.weakDomainThreshold && t.questionsAnswered > 0)
    .sort((a, b) => a.mastery - b.mastery);

  return weakTopics.slice(0, 3).map((topic) =>
    createRecommendation({
      category: "practice",
      priority: topic.mastery < 50 ? "critical" : "high",
      title: `Practice: ${topic.topicName}`,
      description: `${topic.mastery}% mastery with ${topic.accuracy}% accuracy. ${topic.totalQuestions - topic.questionsAnswered} questions remaining.`,
      rationale: `Below ${config.weakDomainThreshold}% mastery threshold.`,
      topicId: topic.topicId,
      domainId: topic.domainId,
      contentType: "practice",
      estimatedMinutes: config.defaultSessionMinutes,
      estimatedImpact: `+${estimateImpact(topic.mastery)} points potential`,
      actionLabel: "Practice questions",
      actionHref: ROUTES.practice,
      expiresAt: expiresAt.toISOString(),
      confidence: topic.questionsAnswered > 30 ? "high" : "moderate",
    })
  );
}

function suggestMockExamDate(
  mastery: number,
  daysLeft: number,
  mockExamsCompleted: number
): string | null {
  const now = new Date();

  if (daysLeft < 7) return null;
  if (mastery >= 75 && mockExamsCompleted >= 2) {
    return toISODate(addDays(now, Math.min(7, Math.floor(daysLeft / 3))));
  }
  if (mastery >= 60) {
    return toISODate(addDays(now, 14));
  }
  if (mockExamsCompleted === 0 && daysLeft < 60) {
    return toISODate(addDays(now, 7));
  }
  return toISODate(addDays(now, 21));
}

function estimateImpact(currentMastery: number): string {
  const potential = Math.min(15, Math.round((100 - currentMastery) * 0.15));
  return `${potential}`;
}

function createRecommendation(
  params: Omit<StudyRecommendation, "id">
): StudyRecommendation {
  return { id: generateId("rec"), ...params };
}

function buildRecommendationSummary(
  studyToday: StudyRecommendation[],
  toReview: StudyRecommendation[],
  toPractice: StudyRecommendation[],
  totalMinutes: number
): string {
  const parts: string[] = [];

  if (studyToday.length > 0) {
    parts.push(`${studyToday.length} focus item${studyToday.length > 1 ? "s" : ""} for today`);
  }
  if (toReview.length > 0) {
    parts.push(`${toReview.length} topic${toReview.length > 1 ? "s" : ""} to review`);
  }
  if (toPractice.length > 0) {
    parts.push(`${toPractice.length} practice session${toPractice.length > 1 ? "s" : ""}`);
  }

  const activitySummary = parts.length > 0 ? parts.join(", ") : "No urgent items";
  return `${activitySummary}. Estimated study time: ${formatDuration(totalMinutes)}.`;
}

export function recommendationFromWeakDomain(
  domain: DomainAnalysis,
  topic: TopicProgress
): StudyRecommendation {
  return createRecommendation({
    category: "practice",
    priority: domain.mastery < 50 ? "critical" : "high",
    title: `Strengthen ${domain.domainName}`,
    description: `Focus on ${topic.topicName} to improve domain mastery from ${domain.mastery}%.`,
    rationale: "Weak domain detected by progress analyzer.",
    topicId: topic.topicId,
    domainId: domain.domainId,
    contentType: "practice",
    estimatedMinutes: 30,
    estimatedImpact: "+5–10 readiness points",
    actionLabel: "Practice now",
    actionHref: ROUTES.practice,
    expiresAt: addDays(new Date(), 1).toISOString(),
    confidence: "high",
  });
}
