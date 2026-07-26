/**
 * Universal Upload Center — virus scan interface.
 * Integration point for external antivirus scanners (ClamAV, VirusTotal, etc.).
 */

import type {
  IVirusScanService,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import {
  UploadPipelineStage,
  VirusScanVerdict,
} from "@/types/upload-center";

export function createVirusScanService(): IVirusScanService {
  return {
    async scan(
      context: UploadPipelineContext
    ): Promise<UploadServiceResult<UploadStageResult<{ verdict: string }>>> {
      const start = Date.now();
      const enabled = process.env.VIRUS_SCAN_ENABLED === "true";
      const webhookUrl = process.env.VIRUS_SCAN_WEBHOOK_URL;

      if (!enabled || !webhookUrl) {
        const stageResult: UploadStageResult<{ verdict: string }> = {
          stage: UploadPipelineStage.VIRUS_SCAN,
          success: true,
          data: { verdict: VirusScanVerdict.SKIPPED },
          errors: [],
          warnings: enabled
            ? ["Virus scan webhook not configured"]
            : ["Virus scan disabled — set VIRUS_SCAN_ENABLED=true"],
          durationMs: Date.now() - start,
          skipped: true,
          skipReason: enabled ? "Webhook URL not configured" : "Virus scan disabled",
        };
        void context;
        return { success: true, data: stageResult };
      }

      try {
        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uploadId: context.uploadId,
            filename: context.metadata?.originalFilename,
            mimeType: context.metadata?.mimeType,
            sizeBytes: context.metadata?.sizeBytes,
          }),
        });

        const result = (await response.json()) as { clean: boolean; verdict?: string };
        const verdict = result.clean ? VirusScanVerdict.CLEAN : VirusScanVerdict.INFECTED;

        if (!result.clean) {
          return {
            success: false,
            error: {
              code: "VIRUS_DETECTED" as const,
              message: "File failed virus scan",
            },
          };
        }

        return {
          success: true,
          data: {
            stage: UploadPipelineStage.VIRUS_SCAN,
            success: true,
            data: { verdict },
            errors: [],
            warnings: [],
            durationMs: Date.now() - start,
            skipped: false,
          },
        };
      } catch {
        const stageResult: UploadStageResult<{ verdict: string }> = {
          stage: UploadPipelineStage.VIRUS_SCAN,
          success: true,
          data: { verdict: VirusScanVerdict.SKIPPED },
          errors: [],
          warnings: ["Virus scan service unavailable — upload allowed with warning"],
          durationMs: Date.now() - start,
          skipped: true,
          skipReason: "Scanner unavailable",
        };
        return { success: true, data: stageResult };
      }
    },
  };
}

export const virusScanService = createVirusScanService();
