/**
 * Enterprise Question Engine — service barrel export.
 */

export { questionEngine, createQuestionEngine } from "./question-engine.service";

export { questionBankService, createQuestionBankService } from "./question-bank.service";
export { questionService, createQuestionService, localizeQuestion, toRef } from "./question.service";

export { keywordEngine, createKeywordEngine } from "./keyword.engine";
export { explanationEngine, createExplanationEngine } from "./explanation.engine";
export { hintEngine, createHintEngine } from "./hint.engine";
export { difficultyEngine, createDifficultyEngine } from "./difficulty.engine";
export { scoringEngine, createScoringEngine } from "./scoring.engine";
export { timerEngine, createTimerEngine } from "./timer.engine";
export { bookmarkEngine, createBookmarkEngine } from "./bookmark.engine";
export { mistakeBankEngine, createMistakeBankEngine } from "./mistake-bank.engine";
export { reviewEngine, createReviewEngine } from "./review.engine";
export { practiceEngine, createPracticeEngine } from "./practice.engine";
export { mockExamEngine, createMockExamEngine } from "./mock-exam.engine";
export { adaptiveExamEngine, createAdaptiveExamEngine } from "./adaptive-exam.engine";
export { analyticsEngine, createAnalyticsEngine } from "./analytics.engine";

export {
  contentQuestionAdapter,
  createContentQuestionAdapter,
} from "./adapters/content.adapter";
export {
  aiBrainQuestionAdapter,
  createAiBrainQuestionAdapter,
} from "./adapters/ai-brain.adapter";
export {
  uploadCenterQuestionAdapter,
  createUploadCenterQuestionAdapter,
} from "./adapters/upload-center.adapter";

export {
  inMemoryQuestionStore,
  getAllQuestions,
  getFingerprintIndex,
} from "./store/in-memory-question.store";
export {
  inMemorySessionStore,
  inMemoryUserInteractionStore,
  trackSessionAnswer,
  getSessionAnswers,
  generateSessionId,
} from "./store/in-memory-session.store";

export {
  createServiceError,
  success,
  failure,
  generateQuestionId,
  nowIso,
  normalizeAnswer,
  computeQuestionFingerprint,
  textSimilarity,
  emptyKeywordSet,
  emptyExplanationSet,
  createQuestionSkeleton,
  QuestionErrorCode,
} from "./utils/question.utils";
