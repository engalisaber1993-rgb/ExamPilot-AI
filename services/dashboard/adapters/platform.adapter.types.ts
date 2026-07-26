/**
 * Enterprise Live Dashboard — shared platform adapter types.
 */

import type { BrainContext, BrainOutput } from "@/types/ai-brain";
import type { WorkflowContext, WorkflowOutput } from "@/types/learning-workflow";

export type DashboardPlatformData = {
  brainContext: BrainContext;
  brainOutput: BrainOutput;
  workflowContext: WorkflowContext;
  workflowOutput: WorkflowOutput | null;
};
