/**
 * Universal Content Engine — classify stage.
 * Tags extracted entities with domains, confidence, and suggested metadata.
 * AI classification is a future enhancement — uses rule-based heuristics for now.
 */

import type {
  ClassifiedContent,
  ContentClassification,
  ExtractedContent,
  StageResult,
} from "@/types/content";
import { PipelineStage } from "@/types/content";

function classifyEntity(
  entityId: string,
  entityType: string,
  label: string,
  programId: string
): ContentClassification {
  const words = label.toLowerCase().split(/\s+/);
  const suggestedTags = [programId, entityType, ...words.filter((w) => w.length > 4)].slice(
    0,
    8
  );

  return {
    entityId,
    entityType,
    domain: programId,
    subDomain: entityType,
    confidence: 0.75,
    suggestedTags,
  };
}

export const classifierService = {
  /**
   * Classify extracted entities into domains and tag sets.
   * Domain is derived from programId — never hardcoded to a specific certification.
   */
  classify(extracted: ExtractedContent): StageResult<ClassifiedContent> {
    const start = Date.now();
    const classifications: ContentClassification[] = [];
    const programId = extracted.courses[0]?.programId ?? "unknown";

    for (const course of extracted.courses) {
      classifications.push(
        classifyEntity(course.id, "course", course.title, programId)
      );
    }

    for (const chapter of extracted.chapters) {
      classifications.push(
        classifyEntity(chapter.id, "chapter", chapter.title, programId)
      );
    }

    for (const lesson of extracted.lessons) {
      classifications.push(
        classifyEntity(lesson.id, "lesson", lesson.title, programId)
      );
    }

    for (const topic of extracted.topics) {
      classifications.push(
        classifyEntity(topic.id, "topic", topic.name, programId)
      );
    }

    for (const question of extracted.questions) {
      classifications.push(
        classifyEntity(question.id, "question", question.stem, programId)
      );
    }

    const classified: ClassifiedContent = {
      ...extracted,
      classifications,
      classifiedAt: new Date().toISOString(),
    };

    return {
      stage: PipelineStage.CLASSIFY,
      success: true,
      data: classified,
      errors: [],
      warnings: [],
      durationMs: Date.now() - start,
    };
  },
} as const;
