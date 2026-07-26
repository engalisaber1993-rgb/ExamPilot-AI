/**
 * Enterprise Question Engine — keyword engine types.
 * Every question carries keyword enrichment for recall and concept linking.
 */

/** Keyword enrichment bundle attached to each question. */
export type QuestionKeywordSet = {
  /** Primary keyword or concept term. */
  keyword: string;
  /** Memory trigger phrase for quick recall. */
  memoryTrigger: string;
  /** One-line quick recall summary. */
  quickRecall: string;
  /** Link to related concept or topic. */
  conceptLink?: string;
  /** Common mistake students make on this question. */
  commonMistake?: string;
  /** Exam-specific tip for test-takers. */
  examTip?: string;
};

/** Keyword search query across the question bank. */
export type KeywordSearchQuery = {
  keyword?: string;
  conceptLink?: string;
  certification?: string;
  topic?: string;
  limit?: number;
};

/** Keyword search result. */
export type KeywordSearchResult = {
  questionId: string;
  keyword: string;
  memoryTrigger: string;
  topic?: string;
  relevance: number;
};

/** Keyword extraction input (for future AI integration). */
export type KeywordExtractionInput = {
  questionId: string;
  questionText: string;
  choices: string[];
  topic?: string;
  language: string;
};

/** Keyword extraction output. */
export type KeywordExtractionOutput = {
  questionId: string;
  keywordSet: QuestionKeywordSet;
  confidence: number;
};
