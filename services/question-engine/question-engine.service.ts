/**
 * Enterprise Question Engine — top-level facade.
 * Orchestrates all sub-engines and services for the assessment platform.
 */

import type { IQuestionEngine } from "@/types/question-engine";
import { adaptiveExamEngine } from "./adaptive-exam.engine";
import { analyticsEngine } from "./analytics.engine";
import { bookmarkEngine } from "./bookmark.engine";
import { difficultyEngine } from "./difficulty.engine";
import { explanationEngine } from "./explanation.engine";
import { hintEngine } from "./hint.engine";
import { keywordEngine } from "./keyword.engine";
import { mockExamEngine } from "./mock-exam.engine";
import { mistakeBankEngine } from "./mistake-bank.engine";
import { practiceEngine } from "./practice.engine";
import { questionBankService } from "./question-bank.service";
import { questionService } from "./question.service";
import { reviewEngine } from "./review.engine";
import { scoringEngine } from "./scoring.engine";
import { timerEngine } from "./timer.engine";

export function createQuestionEngine(): IQuestionEngine {
  return {
    questionBank: questionBankService,
    question: questionService,
    keyword: keywordEngine,
    explanation: explanationEngine,
    hint: hintEngine,
    difficulty: difficultyEngine,
    scoring: scoringEngine,
    timer: timerEngine,
    bookmark: bookmarkEngine,
    mistakeBank: mistakeBankEngine,
    review: reviewEngine,
    practice: practiceEngine,
    mockExam: mockExamEngine,
    adaptiveExam: adaptiveExamEngine,
    analytics: analyticsEngine,
  };
}

/** Default singleton instance. */
export const questionEngine = createQuestionEngine();
