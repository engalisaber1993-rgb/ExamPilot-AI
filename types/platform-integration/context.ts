/**
 * Platform Integration Layer — session context.
 * Aggregates cross-engine identity and program scope for orchestration.
 */

import type { CertificationConfig } from "@/types/certification";
import type { WorkflowAuthContext } from "@/types/learning-workflow";

/** Session-scoped platform context passed through orchestration. */
export type PlatformContext = {
  sessionId: string;
  userId: string;
  auth: WorkflowAuthContext;
  certificationId?: string;
  certification?: CertificationConfig;
  examDate?: string;
  targetScore?: number;
  language: string;
  createdAt: string;
  updatedAt: string;
};

export type PlatformContextPatch = Partial<
  Pick<
    PlatformContext,
    | "certificationId"
    | "certification"
    | "examDate"
    | "targetScore"
    | "language"
    | "auth"
  >
>;
