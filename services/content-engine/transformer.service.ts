/**
 * Universal Content Engine — transform stage.
 * Converts classified content into platform-ready LearningResources
 * mapped to target output types (courses, flashcards, mock exams, etc.).
 */

import type {
  ClassifiedContent,
  ContentMetadata,
  ContentSource,
  ContentVisibility,
  EducationContext,
  LearningResource,
  OutputManifest,
  StageResult,
  TransformedContent,
} from "@/types/content";
import {
  ContentType,
  ImportStatus,
  LearningOutputType,
  PipelineStage,
} from "@/types/content";

function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function buildMetadata(
  classified: ClassifiedContent,
  visibility: ContentVisibility,
  source: ContentSource,
  programId: string,
  programName: string,
  educationContext: EducationContext
): ContentMetadata {
  const course = classified.courses[0];
  return {
    id: generateId("meta"),
    title: course?.title ?? `Import ${classified.importId}`,
    source,
    language: "en",
    visibility,
    educationContext,
    programId,
    programName,
    tags: classified.classifications.flatMap((c) => c.suggestedTags).slice(0, 20),
    status: ImportStatus.PROCESSING,
    importedAt: classified.extractedAt,
  };
}

function wrapResource(
  importId: string,
  payload: LearningResource["payload"],
  metadata: ContentMetadata,
  visibility: ContentVisibility,
  outputTargets: LearningOutputType[]
): LearningResource {
  const now = new Date().toISOString();
  return {
    id: generateId("resource"),
    importId,
    payload,
    metadata,
    visibility,
    outputTargets,
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}

const OUTPUT_ENTITY_MAP: Record<
  LearningOutputType,
  (classified: ClassifiedContent) => LearningResource["payload"][]
> = {
  [LearningOutputType.INTERACTIVE_COURSE]: (c) =>
    c.courses.map((data) => ({ type: ContentType.COURSE, data })),
  [LearningOutputType.QUESTION_BANK]: (c) =>
    c.questions.map((data) => ({ type: ContentType.QUESTION, data })),
  [LearningOutputType.FLASHCARDS]: (c) =>
    c.flashcards.map((data) => ({ type: ContentType.FLASHCARD, data })),
  [LearningOutputType.SUMMARIES]: (c) =>
    c.summaries.map((data) => ({ type: ContentType.SUMMARY, data })),
  [LearningOutputType.MOCK_EXAMS]: (c) =>
    c.questions.slice(0, 10).map((data) => ({ type: ContentType.QUESTION, data })),
  [LearningOutputType.AI_TUTOR_KNOWLEDGE]: (c) =>
    c.knowledgeGraphs.map((data) => ({ type: ContentType.KNOWLEDGE_GRAPH, data })),
  [LearningOutputType.ANALYTICS]: (c) =>
    c.topics.map((data) => ({ type: ContentType.TOPIC, data })),
  [LearningOutputType.STUDY_PLANS]: (c) =>
    c.chapters.map((data) => ({ type: ContentType.CHAPTER, data })),
};

export const transformerService = {
  /**
   * Transform classified content into LearningResources for each target output.
   */
  transform(
    classified: ClassifiedContent,
    options: {
      visibility: ContentVisibility;
      source: ContentSource;
      programId: string;
      programName: string;
      educationContext: EducationContext;
      targetOutputs?: LearningOutputType[];
    }
  ): StageResult<TransformedContent> {
    const start = Date.now();
    const targets =
      options.targetOutputs ?? (Object.values(LearningOutputType) as LearningOutputType[]);

    const metadata = buildMetadata(
      classified,
      options.visibility,
      options.source,
      options.programId,
      options.programName,
      options.educationContext
    );

    const resources: LearningResource[] = [];
    const outputManifest: OutputManifest = {};

    for (const outputType of targets) {
      const payloadBuilder = OUTPUT_ENTITY_MAP[outputType];
      const payloads = payloadBuilder(classified);
      const resourceIds: string[] = [];

      for (const payload of payloads) {
        const resource = wrapResource(
          classified.importId,
          payload,
          metadata,
          options.visibility,
          [outputType]
        );
        resources.push(resource);
        resourceIds.push(resource.id);
      }

      outputManifest[outputType] = {
        resourceIds,
        ready: resourceIds.length > 0,
      };
    }

    const transformed: TransformedContent = {
      importId: classified.importId,
      resources,
      outputManifest,
      transformedAt: new Date().toISOString(),
    };

    return {
      stage: PipelineStage.TRANSFORM,
      success: true,
      data: transformed,
      errors: [],
      warnings: [],
      durationMs: Date.now() - start,
    };
  },
} as const;
