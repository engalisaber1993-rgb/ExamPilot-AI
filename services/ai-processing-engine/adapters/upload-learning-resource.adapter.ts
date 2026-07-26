/**
 * AI Processing Engine — upload learning resource adapter.
 * Converts Upload Center output into AI Processing Engine input.
 */

import type {
  AiProcessingContent,
  AiProcessingInput,
  ILearningResourceAdapter,
} from "@/types/ai-processing-engine";
import type {
  ParsedUploadDocument,
  UploadLearningResource,
} from "@/types/upload-center";

function mapSections(
  sections: ParsedUploadDocument["sections"]
): NonNullable<AiProcessingContent["sections"]> {
  return sections.map((s) => ({
    id: s.id,
    title: s.title,
    content: s.content,
    level: s.level,
    children: mapSections(s.children),
  }));
}

export function createUploadLearningResourceAdapter(): ILearningResourceAdapter {
  return {
    fromUploadLearningResource(
      resource: UploadLearningResource,
      parsedDocument?: ParsedUploadDocument
    ): AiProcessingInput {
      const content: AiProcessingContent | undefined = parsedDocument
        ? {
            title: parsedDocument.title,
            rawText: parsedDocument.rawText,
            sections: mapSections(parsedDocument.sections),
            pageCount: parsedDocument.pageCount,
            languageHint: resource.descriptor?.language,
          }
        : undefined;

      return {
        resourceId: resource.id,
        uploadId: resource.uploadId,
        learningResource: resource,
        parsedDocument,
        content,
        contentVersion: resource.version,
      };
    },
  };
}

export const uploadLearningResourceAdapter = createUploadLearningResourceAdapter();
