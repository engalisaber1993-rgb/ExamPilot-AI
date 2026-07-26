/**
 * Universal Content Engine — orchestrator.
 * Runs the full pipeline: Import → Validate → Parse → Extract → Classify → Transform → Store → Publish
 */

import { importerService } from "./importer.service";
import { validatorService } from "./validator.service";
import { parseService } from "./parse.service";
import { extractorService } from "./extractor.service";
import { classifierService } from "./classifier.service";
import { transformerService } from "./transformer.service";
import type {
  ContentImportRequest,
  ContentPipelineResult,
  LearningResource,
  PipelineOptions,
  StageResult,
} from "@/types/content";
import {
  ContentSource,
  ContentVisibility,
  EducationContext,
  ImportStatus,
  PipelineStage,
} from "@/types/content";

/** In-memory store — replace with persistent storage in production. */
const resourceStore = new Map<string, LearningResource>();
const publishedResources = new Map<string, LearningResource>();

function shouldSkipStage(stage: PipelineStage, options?: PipelineOptions): boolean {
  return options?.skipStages?.includes(stage) ?? false;
}

export const universalContentEngine = {
  /** Process a content import through the full pipeline. */
  async processImport(
    request: ContentImportRequest,
    options?: PipelineOptions
  ): Promise<ContentPipelineResult> {
    const stages: StageResult[] = [];
    const importId = `pipeline-${Date.now()}`;

    // ── Validate (pre-import) ───────────────────────────────────────────
    if (!shouldSkipStage(PipelineStage.VALIDATE, options)) {
      const validation = validatorService.validateRequest(request);
      stages.push(validation);
      if (!validation.success) {
        return this.buildFailureResult(importId, stages);
      }
    }

    // ── Import ──────────────────────────────────────────────────────────
    let importedDocument;
    if (!shouldSkipStage(PipelineStage.IMPORT, options)) {
      const importResult = await importerService.import(request);
      stages.push(importResult);
      if (!importResult.success || !importResult.data) {
        return this.buildFailureResult(importId, stages);
      }
      importedDocument = importResult.data;
    } else {
      return this.buildFailureResult(importId, stages, "Import stage cannot be skipped");
    }

    const resolvedImportId = importedDocument.id;

    // ── Validate (post-import) ──────────────────────────────────────────
    const docValidation = validatorService.validateDocument(importedDocument);
    stages.push(docValidation);
    if (!docValidation.success) {
      return this.buildFailureResult(resolvedImportId, stages);
    }

    // ── Parse ───────────────────────────────────────────────────────────
    let parsedDocument;
    if (!shouldSkipStage(PipelineStage.PARSE, options)) {
      const parseResult = await parseService.parse(importedDocument, {
        importId: resolvedImportId,
        language: request.language ?? "en",
        programId: request.programId,
      });
      stages.push(parseResult);
      if (!parseResult.success || !parseResult.data) {
        return this.buildFailureResult(resolvedImportId, stages);
      }
      parsedDocument = parseResult.data;
    } else {
      return this.buildFailureResult(resolvedImportId, stages, "Parse stage cannot be skipped");
    }

    // ── Extract ─────────────────────────────────────────────────────────
    let extractedContent;
    if (!shouldSkipStage(PipelineStage.EXTRACT, options)) {
      const extractResult = extractorService.extract(
        parsedDocument,
        request.programId,
        request.programName
      );
      stages.push(extractResult);
      if (!extractResult.success || !extractResult.data) {
        return this.buildFailureResult(resolvedImportId, stages);
      }
      extractedContent = extractResult.data;
    } else {
      return this.buildFailureResult(resolvedImportId, stages, "Extract stage cannot be skipped");
    }

    // ── Classify ────────────────────────────────────────────────────────
    let classifiedContent;
    if (!shouldSkipStage(PipelineStage.CLASSIFY, options)) {
      const classifyResult = classifierService.classify(extractedContent);
      stages.push(classifyResult);
      if (!classifyResult.success || !classifyResult.data) {
        return this.buildFailureResult(resolvedImportId, stages);
      }
      classifiedContent = classifyResult.data;
    } else {
      return this.buildFailureResult(resolvedImportId, stages, "Classify stage cannot be skipped");
    }

    // ── Transform ───────────────────────────────────────────────────────
    let transformedContent;
    if (!shouldSkipStage(PipelineStage.TRANSFORM, options)) {
      const transformResult = transformerService.transform(classifiedContent, {
        visibility: request.visibility,
        source: request.source,
        programId: request.programId,
        programName: request.programName,
        educationContext: request.educationContext,
        targetOutputs: options?.targetOutputs ?? request.targetOutputs,
      });
      stages.push(transformResult);
      if (!transformResult.success || !transformResult.data) {
        return this.buildFailureResult(resolvedImportId, stages);
      }
      transformedContent = transformResult.data;
    } else {
      return this.buildFailureResult(resolvedImportId, stages, "Transform stage cannot be skipped");
    }

    // ── Store ───────────────────────────────────────────────────────────
    const publishedResourceIds: string[] = [];
    if (!shouldSkipStage(PipelineStage.STORE, options) && !options?.dryRun) {
      const storeResult = this.store(transformedContent.resources);
      stages.push(storeResult);
    }

    // ── Publish ─────────────────────────────────────────────────────────
    if (!shouldSkipStage(PipelineStage.PUBLISH, options) && !options?.dryRun) {
      const publishResult = this.publish(
        transformedContent.resources,
        request.visibility
      );
      stages.push(publishResult);
      if (publishResult.data) {
        publishedResourceIds.push(...publishResult.data);
      }
    }

    const metadata = transformedContent.resources[0]?.metadata ?? {
      id: resolvedImportId,
      title: request.programName,
      source: request.source,
      language: request.language ?? "en",
      visibility: request.visibility,
      educationContext: request.educationContext,
      programId: request.programId,
      programName: request.programName,
      tags: request.tags ?? [],
      status: ImportStatus.COMPLETED,
      importedAt: importedDocument.importedAt,
      processedAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
    };

    metadata.status = ImportStatus.COMPLETED;
    metadata.processedAt = new Date().toISOString();
    if (publishedResourceIds.length > 0) {
      metadata.publishedAt = new Date().toISOString();
    }

    return {
      importId: resolvedImportId,
      status: ImportStatus.COMPLETED,
      metadata,
      stages,
      transformed: transformedContent,
      publishedResourceIds,
      completedAt: new Date().toISOString(),
    };
  },

  store(resources: LearningResource[]): StageResult<string[]> {
    const start = Date.now();
    const ids: string[] = [];

    for (const resource of resources) {
      resourceStore.set(resource.id, resource);
      ids.push(resource.id);
    }

    return {
      stage: PipelineStage.STORE,
      success: true,
      data: ids,
      errors: [],
      warnings: [],
      durationMs: Date.now() - start,
    };
  },

  publish(
    resources: LearningResource[],
    visibility: (typeof ContentVisibility)[keyof typeof ContentVisibility]
  ): StageResult<string[]> {
    const start = Date.now();
    const ids: string[] = [];

    for (const resource of resources) {
      const published = {
        ...resource,
        visibility,
        updatedAt: new Date().toISOString(),
      };
      publishedResources.set(resource.id, published);
      ids.push(resource.id);
    }

    return {
      stage: PipelineStage.PUBLISH,
      success: true,
      data: ids,
      errors: [],
      warnings: [],
      durationMs: Date.now() - start,
    };
  },

  getStoredResource(id: string): LearningResource | null {
    return resourceStore.get(id) ?? null;
  },

  getPublishedResource(id: string): LearningResource | null {
    return publishedResources.get(id) ?? null;
  },

  getPublishedByVisibility(
    visibility: (typeof ContentVisibility)[keyof typeof ContentVisibility]
  ): LearningResource[] {
    return [...publishedResources.values()].filter(
      (r) => r.visibility === visibility
    );
  },

  getAllStoredResources(): LearningResource[] {
    return [...resourceStore.values()];
  },

  buildFailureResult(
    importId: string,
    stages: StageResult[],
    message?: string
  ): ContentPipelineResult {
    if (message) {
      stages.push({
        stage: PipelineStage.IMPORT,
        success: false,
        errors: [
          {
            code: "PIPELINE_ABORT",
            message,
            stage: PipelineStage.IMPORT,
            recoverable: false,
          },
        ],
        warnings: [],
        durationMs: 0,
      });
    }

    return {
      importId,
      status: ImportStatus.FAILED,
      metadata: {
        id: importId,
        title: "Failed Import",
        source: ContentSource.TEXT,
        language: "en",
        visibility: ContentVisibility.PRIVATE,
        educationContext: EducationContext.CUSTOM,
        programId: "unknown",
        programName: "Unknown",
        tags: [],
        status: ImportStatus.FAILED,
        importedAt: new Date().toISOString(),
      },
      stages,
      publishedResourceIds: [],
      completedAt: new Date().toISOString(),
    };
  },
} as const;

/** Primary export alias matching the service file name. */
export const contentEngineService = universalContentEngine;
