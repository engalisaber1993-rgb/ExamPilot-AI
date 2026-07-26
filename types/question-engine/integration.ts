/**
 * Enterprise Question Engine — cross-engine integration types.
 * Adapters bridge Upload Center, Content Engine, AI Brain, and Auth
 * without modifying those modules.
 */

import type { QuestionAttempt as BrainQuestionAttempt } from "@/types/ai-brain";
import type { Question as ContentQuestion } from "@/types/content";
import type { QuestionExtractionRef } from "@/types/upload-center";
import type { EnterpriseQuestion } from "./question";

/** Input from Upload Center question extraction stage. */
export type UploadQuestionImportInput = {
  uploadId: string;
  extraction: QuestionExtractionRef;
  programId: string;
  programName: string;
  language: string;
  originalLanguage: string;
};

/** Input from Universal Content Engine question payload. */
export type ContentQuestionImportInput = {
  contentQuestion: ContentQuestion;
  programId: string;
  programName: string;
  language: string;
};

/** Output for AI Brain progress integration. */
export type BrainAttemptExport = {
  attempts: BrainQuestionAttempt[];
  certificationId: string;
  capturedAt: string;
};

/** Auth context for question engine operations. */
export type QuestionEngineAuthContext = {
  userId: string;
  organizationId?: string;
  roles: string[];
  permissions: string[];
  language: string;
};

/** Content adapter contract — maps external question formats to EnterpriseQuestion. */
export interface IContentQuestionAdapter {
  fromContentQuestion(input: ContentQuestionImportInput): EnterpriseQuestion;
  fromUploadExtraction(input: UploadQuestionImportInput): EnterpriseQuestion[];
  toContentQuestion(question: EnterpriseQuestion): ContentQuestion;
}

/** AI Brain adapter contract — exports attempts and imports progress signals. */
export interface IAiBrainQuestionAdapter {
  toBrainAttempts(
    userId: string,
    certificationId: string,
    attempts: import("./analytics").QuestionAttemptRecord[]
  ): BrainQuestionAttempt[];
  fromBrainSnapshot(snapshot: import("@/types/ai-brain").ProgressSnapshot): {
    weakTopicIds: string[];
    strongTopicIds: string[];
    overallAccuracy: number;
  };
}

/** Upload Center adapter contract — ingests extracted questions into the bank. */
export interface IUploadCenterQuestionAdapter {
  importFromUpload(input: UploadQuestionImportInput): Promise<{
    imported: EnterpriseQuestion[];
    skipped: number;
  }>;
}
