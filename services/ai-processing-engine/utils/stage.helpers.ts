/**
 * AI Processing Engine — shared stage service helpers.
 */

import type {
  AiProcessingContext,
  AiProcessingStage,
  AiStageResult,
  IAiProvider,
} from "@/types/ai-processing-engine";
import { nowIso, stubConfidence, stubQuality } from "./ai-processing.utils";

export function createStubStageResult<T>(
  stage: AiProcessingStage,
  data: T,
  provider: IAiProvider,
  options?: {
    warnings?: string[];
    skipped?: boolean;
    skipReason?: string;
    confidence?: number;
    quality?: number;
    startMs?: number;
  }
): AiStageResult<T> {
  const start = options?.startMs ?? Date.now();
  return {
    stage,
    success: true,
    data,
    errors: [],
    warnings: options?.warnings ?? [`${stage} stub — no AI model configured`],
    durationMs: Date.now() - start,
    skipped: options?.skipped ?? true,
    skipReason: options?.skipReason ?? "AI model not yet implemented",
    confidence: stubConfidence(options?.confidence ?? 0.5),
    quality: stubQuality(options?.quality ?? 50),
    providerId: provider.providerId,
    modelId: provider.config.defaultModel,
    version: 1,
  };
}

export function getContentText(context: AiProcessingContext): string {
  const { input } = context;
  if (input.parsedDocument?.rawText) return input.parsedDocument.rawText;
  if (input.content?.rawText) return input.content.rawText;
  return input.learningResource.descriptor?.title ?? "";
}

export function getTitle(context: AiProcessingContext): string {
  const { input } = context;
  return (
    input.parsedDocument?.title ??
    input.content?.title ??
    input.learningResource.metadata?.title ??
    "Untitled Resource"
  );
}

export { nowIso };
