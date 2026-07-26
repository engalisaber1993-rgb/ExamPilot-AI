/**
 * Enterprise AI Tutor Platform — Enrichment engine.
 * Assembles the complete TutorQuestionEnrichment payload.
 */

import type {
  AiTutorConfig,
  ICertificationTutorAdapter,
  IContentEngineTutorAdapter,
  IEnrichmentEngine,
  IExplanationEngine,
  ILocalizationEngine,
  IQuestionEngineTutorAdapter,
  IReadinessImpactEngine,
  IReviewSchedulerEngine,
  IWeakAreaEngine,
  TutorContext,
  TutorQuestionEnrichment,
} from "@/types/ai-tutor";
import type { EnterpriseQuestion } from "@/types/question-engine";
import { formatCorrectAnswer, nowIso, success } from "../utils/tutor.utils";

export type EnrichmentEngineDependencies = {
  explanation: IExplanationEngine;
  localization: ILocalizationEngine;
  weakArea: IWeakAreaEngine;
  readinessImpact: IReadinessImpactEngine;
  reviewScheduler: IReviewSchedulerEngine;
  questionAdapter: IQuestionEngineTutorAdapter;
  contentAdapter: IContentEngineTutorAdapter;
  certificationAdapter: ICertificationTutorAdapter;
  config: AiTutorConfig;
};

export function createEnrichmentEngine(deps: EnrichmentEngineDependencies): IEnrichmentEngine {
  return {
    async enrich(question, context, options = {}) {
      const { submittedAnswer, includeRelatedContent = true } = options;
      const userLanguage = context.userLanguage;

      const certificationRef = await resolveCertificationReference(
        deps.certificationAdapter,
        context.certificationId,
        userLanguage
      );

      const topicId = question.context.topic;
      const domainId = question.context.domain;

      const blueprintResult = topicId
        ? await deps.certificationAdapter.resolveBlueprintForTopic(
            context.certificationId,
            topicId
          )
        : { success: true as const, data: null };

      const outcomeResult = topicId
        ? await deps.certificationAdapter.resolveLearningOutcome(
            context.certificationId,
            topicId
          )
        : { success: true as const, data: null };

      const choiceAnalyses = deps.explanation.buildChoiceAnalyses(
        question,
        submittedAnswer,
        context.explanationDepth
      );

      const whyCorrect = deps.explanation.buildWhyCorrect(
        question,
        context.explanationDepth
      );

      const userLanguageTranslation = deps.localization.translateQuestion(
        question,
        userLanguage
      );

      const weakAreaDetection = deps.weakArea.detect(context, topicId, domainId);

      const topicAccuracy =
        weakAreaDetection[0]?.accuracy ??
        (context.recentAttempts.length
          ? Math.round(context.readinessScore)
          : 100);

      const recommendedReviewDate = topicId
        ? deps.reviewScheduler.calculateReviewDate(context, topicId, topicAccuracy)
        : nowIso();

      const readinessImpact = deps.readinessImpact.calculate(
        context,
        question,
        submittedAnswer !== undefined
          ? choiceAnalyses.some(
              (c) =>
                c.isCorrect &&
                (c.choiceId === submittedAnswer ||
                  c.choiceText === submittedAnswer)
            )
          : undefined
      );

      const estimatedStudyTimeMinutes = deps.reviewScheduler.estimateStudyTime(
        question,
        context.explanationDepth
      );

      let relatedQuestions: TutorQuestionEnrichment["relatedQuestions"] = [];
      let relatedFlashcards: TutorQuestionEnrichment["relatedFlashcards"] = [];
      let relatedResources: TutorQuestionEnrichment["relatedResources"] = [];

      if (includeRelatedContent) {
        const relatedQResult = await deps.questionAdapter.getRelatedQuestions(
          question.id,
          deps.config.maxRelatedQuestions
        );
        if (relatedQResult.success) {
          relatedQuestions = relatedQResult.data.map((q, index) => ({
            questionId: q.id,
            keyword: q.keywordSet.keyword,
            topicId: q.context.topic,
            topicName: q.context.topicName,
            difficulty: q.difficulty,
            relevanceScore: 1 - index * 0.1,
          }));
        }

        if (topicId) {
          const flashcardResult = await deps.contentAdapter.getRelatedFlashcards(
            topicId,
            deps.config.maxRelatedFlashcards
          );
          if (flashcardResult.success) {
            relatedFlashcards = flashcardResult.data.map((fc, index) => ({
              flashcardId: fc.id,
              front: fc.front,
              back: fc.back,
              topicId,
              relevanceScore: 1 - index * 0.1,
            }));
          }

          const resourceResult = await deps.contentAdapter.getRelatedResources(
            topicId,
            deps.config.maxRelatedResources
          );
          if (resourceResult.success) {
            relatedResources = resourceResult.data.map((res, index) => ({
              resourceId: res.id,
              title: res.title,
              resourceType: mapResourceType(res.type),
              url: res.url,
              topicId,
              relevanceScore: 1 - index * 0.1,
            }));
          }
        }

        for (const ref of question.learningResourceRefs.slice(
          0,
          deps.config.maxRelatedResources
        )) {
          if (relatedResources.some((r) => r.resourceId === ref.resourceId)) continue;
          relatedResources.push({
            resourceId: ref.resourceId,
            title: ref.title ?? ref.resourceId,
            resourceType: mapResourceType(ref.resourceType),
            url: ref.url,
            topicId,
            relevanceScore: 0.5,
          });
        }
      }

      const learningObjective =
        outcomeResult.success && outcomeResult.data
          ? deps.certificationAdapter.resolveLocalizedText(
              outcomeResult.data.statement,
              userLanguage
            )
          : question.explanationSet.conceptReview ??
            `Demonstrate understanding of ${question.keywordSet.keyword}.`;

      const enrichment: TutorQuestionEnrichment = {
        questionId: question.id,
        questionVersion: question.version,
        originalQuestion: question.originalQuestion,
        userLanguageTranslation,
        userLanguage,
        keyword: question.keywordSet.keyword,
        difficulty: question.difficulty,
        topic: question.context.topicName ?? question.context.topic ?? "General",
        topicId,
        domain: question.context.domainName ?? question.context.domain ?? "General",
        domainId,
        certificationReference: certificationRef,
        blueprintReference:
          blueprintResult.success && blueprintResult.data
            ? {
                blueprintId: blueprintResult.data.id,
                blueprintName: deps.certificationAdapter.resolveLocalizedText(
                  blueprintResult.data.name,
                  userLanguage
                ),
                sectionId: blueprintResult.data.sections.find(
                  (s) => s.topicId === topicId
                )?.id,
                sectionName: blueprintResult.data.sections.find(
                  (s) => s.topicId === topicId
                )
                  ? deps.certificationAdapter.resolveLocalizedText(
                      blueprintResult.data.sections.find((s) => s.topicId === topicId)!
                        .name,
                      userLanguage
                    )
                  : undefined,
                weightPercent: blueprintResult.data.sections.find(
                  (s) => s.topicId === topicId
                )?.weightPercent,
                isOfficial: blueprintResult.data.isOfficial,
              }
            : undefined,
        correctAnswer: formatCorrectAnswer(question.correctAnswer),
        whyCorrect,
        choiceAnalyses,
        learningObjective,
        memoryTip:
          question.memoryHint ??
          question.keywordSet.memoryTrigger ??
          question.keywordSet.quickRecall,
        mnemonic:
          question.explanationSet.memoryTrick ??
          question.keywordSet.examTip ??
          question.keywordSet.quickRecall,
        relatedQuestions,
        relatedFlashcards,
        relatedResources,
        recommendedReviewDate,
        weakAreaDetection,
        readinessImpact,
        estimatedStudyTimeMinutes,
        explanationDepth: context.explanationDepth,
        interactionMode: context.interactionMode,
        enrichedAt: nowIso(),
      };

      return success(enrichment);
    },
  };
}

async function resolveCertificationReference(
  adapter: ICertificationTutorAdapter,
  certificationId: string,
  locale: string
) {
  const result = await adapter.getCertification(certificationId);
  if (!result.success) {
    return {
      certificationId,
      certificationCode: certificationId,
      certificationName: certificationId,
    };
  }

  const cert = result.data;
  return {
    certificationId: cert.id,
    certificationCode: cert.code,
    certificationName: adapter.resolveLocalizedText(cert.title, locale),
    providerId: cert.providerId,
  };
}

function mapResourceType(
  type: string
): TutorQuestionEnrichment["relatedResources"][number]["resourceType"] {
  const valid = [
    "document",
    "video",
    "article",
    "course",
    "flashcard",
    "lesson",
    "summary",
  ] as const;
  return valid.includes(type as (typeof valid)[number])
    ? (type as (typeof valid)[number])
    : "document";
}
