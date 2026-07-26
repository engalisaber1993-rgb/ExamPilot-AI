/**
 * Enterprise Question Engine — explanation engine types.
 * Rich answer explanations for learning reinforcement.
 */

/** Explanation for a specific choice or answer path. */
export type ChoiceExplanation = {
  choiceId?: string;
  answerKey?: string;
  isCorrect: boolean;
  explanation: string;
  wrongAnswerAnalysis?: string;
};

/** Full explanation bundle for a question. */
export type QuestionExplanationSet = {
  /** Why the correct answer is correct. */
  correctExplanation: string;
  /** Per-choice wrong answer analysis. */
  wrongAnswerAnalyses: ChoiceExplanation[];
  /** Concept review summary. */
  conceptReview?: string;
  /** Memory trick or mnemonic. */
  memoryTrick?: string;
  /** Related topic identifiers. */
  relatedTopicIds: string[];
  /** Related question identifiers. */
  relatedQuestionIds: string[];
  /** Reference resource links. */
  referenceResources: ExplanationResourceRef[];
};

/** Reference resource linked from an explanation. */
export type ExplanationResourceRef = {
  resourceId: string;
  title: string;
  type: "document" | "video" | "article" | "course" | "flashcard";
  url?: string;
};

/** Explanation request for a submitted answer. */
export type ExplanationRequest = {
  questionId: string;
  submittedAnswer: string | string[] | Record<string, string>;
  displayLanguage: string;
  includeWrongAnalysis: boolean;
};

/** Explanation response tailored to the submitted answer. */
export type ExplanationResponse = {
  questionId: string;
  isCorrect: boolean;
  correctExplanation: string;
  wrongAnswerAnalysis?: string;
  conceptReview?: string;
  memoryTrick?: string;
  relatedTopics: string[];
  relatedQuestions: string[];
  referenceResources: ExplanationResourceRef[];
};
