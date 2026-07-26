/**
 * Enterprise Question Engine — Upload Center adapter.
 * Ingests extracted questions from upload pipeline into the question bank.
 */

import type {
  IQuestionBankService,
  IUploadCenterQuestionAdapter,
  UploadQuestionImportInput,
} from "@/types/question-engine";
import { questionBankService } from "../question-bank.service";
import { contentQuestionAdapter } from "./content.adapter";

export function createUploadCenterQuestionAdapter(
  bank: IQuestionBankService = questionBankService
): IUploadCenterQuestionAdapter {
  return {
    async importFromUpload(input: UploadQuestionImportInput) {
      const questions = contentQuestionAdapter.fromUploadExtraction(input);
      const imported = [];

      for (const question of questions) {
        const result = await bank.create(question);
        if (result.success) imported.push(result.data);
      }

      return {
        imported,
        skipped: questions.length - imported.length,
      };
    },
  };
}

export const uploadCenterQuestionAdapter = createUploadCenterQuestionAdapter();
