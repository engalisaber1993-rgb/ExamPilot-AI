/**
 * Enterprise Learning Workflow Engine — cross-engine integration types.
 * Adapters bridge AI Brain, Question Engine, Upload Center, Content Engine,
 * Auth, and Marketplace without modifying those modules.
 */

import type {
  BrainContext,
  BrainOutput,
  DailyRecommendations,
  PlannerOutput,
  ProgressAnalysis,
  ReadinessAssessment,
  StudentProfile,
} from "@/types/ai-brain";
import type { LearningResource } from "@/types/content";
import type { QuestionAttemptRecord } from "@/types/question-engine";
import type { UploadLearningResource } from "@/types/upload-center";
import type { WorkflowContext } from "./context";

/** Auth context for workflow operations. */
export type WorkflowAuthContext = {
  userId: string;
  organizationId?: string;
  roles: string[];
  permissions: string[];
  language: string;
};

/** AI Brain adapter contract — imports intelligence signals. */
export interface IAiBrainWorkflowAdapter {
  buildContextFromBrain(
    brainContext: BrainContext,
    brainOutput: BrainOutput
  ): Partial<WorkflowContext>;
  toBrainContext(context: WorkflowContext): BrainContext;
  extractRecommendations(
    recommendations: DailyRecommendations
  ): WorkflowContext["aiRecommendations"];
  extractReadiness(assessment: ReadinessAssessment): number;
  extractProgressAnalysis(
    analysis: ProgressAnalysis
  ): { weakAreas: string[]; strongAreas: string[] };
}

/** Question Engine adapter contract — imports attempt and mistake data. */
export interface IQuestionEngineWorkflowAdapter {
  fromAttemptRecords(
    attempts: QuestionAttemptRecord[]
  ): WorkflowContext["questionHistory"];
  extractWeakTopics(
    attempts: QuestionAttemptRecord[],
    threshold?: number
  ): string[];
  extractStrongTopics(
    attempts: QuestionAttemptRecord[],
    threshold?: number
  ): string[];
}

/** Upload Center adapter contract — imports learning resources. */
export interface IUploadCenterWorkflowAdapter {
  fromUploadResources(
    resources: UploadLearningResource[]
  ): LearningResource[];
  extractCompletedResources(
    resources: UploadLearningResource[]
  ): WorkflowContext["completedResources"];
}

/** Content Engine adapter contract — imports catalog resources. */
export interface IContentEngineWorkflowAdapter {
  fromLearningResources(
    resources: LearningResource[]
  ): WorkflowContext["learningResources"];
  filterByTopic(
    resources: LearningResource[],
    topicIds: string[]
  ): LearningResource[];
}

/** Marketplace adapter contract — imports community resources. */
export interface IMarketplaceWorkflowAdapter {
  getCommunityResourceIds(topicIds: string[]): Promise<string[]>;
  getOfficialResourceIds(certificationId: string): Promise<string[]>;
}

/** Knowledge Graph adapter contract — topic relationship signals. */
export interface IKnowledgeGraphWorkflowAdapter {
  getPrerequisiteTopicIds(topicId: string): Promise<string[]>;
  getRelatedTopicIds(topicId: string): Promise<string[]>;
  getTopicMasteryPath(topicId: string): Promise<string[]>;
}

/** Enterprise Database adapter contract — persistence bridge. */
export interface IEnterpriseDatabaseWorkflowAdapter {
  loadStudentProfile(userId: string): Promise<StudentProfile | null>;
  loadQuestionHistory(
    userId: string,
    certificationId: string
  ): Promise<QuestionAttemptRecord[]>;
  loadMockExamResults(
    userId: string,
    certificationId: string
  ): Promise<WorkflowContext["mockExamResults"]>;
}

/** Planner bridge — maps AI Brain planner output to workflow plans. */
export interface IPlannerBridgeAdapter {
  fromBrainPlannerOutput(output: PlannerOutput): {
    dailyPlan?: import("./plan").WorkflowDailyPlan;
    weeklyPlan?: import("./plan").WorkflowWeeklyPlan;
    monthlyPlan?: import("./plan").WorkflowMonthlyPlan;
  };
}
