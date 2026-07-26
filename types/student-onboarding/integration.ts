/**
 * Student Onboarding & Learning Journey — cross-engine adapter contracts.
 * Adapters consume existing engines without modifying them.
 */

import type {
  BrainContext,
  BrainOutput,
  StudentProfile,
  StudyCapacity,
} from "@/types/ai-brain";
import type { Certification, ExamVersion } from "@/types/certification-management";
import type { WorkflowContext, WorkflowOutput } from "@/types/learning-workflow";
import type { IQuestionEngine } from "@/types/question-engine";
import type { IUploadEngine } from "@/types/upload-center";
import type { IPlatformEventBus } from "@/types/platform-integration";
import type { OnboardingContext } from "./context";
import type { InitialAssessmentProfile, LearningPlanBundle, OnboardingProfile } from "./models";
import type { OnboardingServiceResult } from "./result";

/** AI Brain engine adapter — profile creation and initial assessment. */
export interface IAiBrainOnboardingAdapter {
  buildStudentProfile(profile: OnboardingProfile): StudentProfile;
  buildBrainContext(context: OnboardingContext): BrainContext;
  runInitialAssessment(context: OnboardingContext): InitialAssessmentProfile;
  analyze(context: BrainContext): BrainOutput;
  calculateStudyCapacity(profile: StudentProfile): StudyCapacity;
}

/** Certification Management adapter — certification and version resolution. */
export interface ICertificationOnboardingAdapter {
  getCertification(
    certificationId: string
  ): Promise<OnboardingServiceResult<Certification>>;
  getExamVersion(
    versionId: string
  ): Promise<OnboardingServiceResult<ExamVersion>>;
  validateCertificationSelection(
    certificationId: string,
    versionId: string
  ): Promise<OnboardingServiceResult<{ valid: boolean; certificationName: string }>>;
}

/** Learning Workflow adapter — plan generation and dashboard bootstrap. */
export interface ILearningWorkflowOnboardingAdapter {
  buildWorkflowContext(
    profile: OnboardingProfile,
    assessment: InitialAssessmentProfile
  ): WorkflowContext;
  generateLearningPlan(
    context: WorkflowContext
  ): Promise<OnboardingServiceResult<LearningPlanBundle>>;
  orchestrateWorkflow(
    context: WorkflowContext
  ): Promise<OnboardingServiceResult<WorkflowOutput>>;
}

/** Question Engine adapter — practice baseline for assessment. */
export interface IQuestionEngineOnboardingAdapter {
  getEngine(): IQuestionEngine;
  estimateQuestionBaseline(
    certificationId: string,
    knowledgeScore: number
  ): { estimatedAccuracy: number; recommendedDailyQuestions: number };
}

/** Upload Center adapter — content availability check for onboarding. */
export interface IUploadCenterOnboardingAdapter {
  getEngine(): IUploadEngine;
  checkContentReadiness(certificationId: string): {
    hasUploadedContent: boolean;
    resourceCount: number;
  };
}

/** Platform Integration adapter — publish lifecycle events to platform bus. */
export interface IPlatformOnboardingAdapter {
  getEventBus(): IPlatformEventBus;
  publishUserCreated(userId: string, email: string, sessionId: string): Promise<void>;
  publishProgramSelected(
    userId: string,
    certificationId: string,
    sessionId: string
  ): Promise<void>;
  publishWorkflowUpdated(
    userId: string,
    workflowOutput: WorkflowOutput,
    sessionId: string
  ): Promise<void>;
  publishReadinessChanged(
    userId: string,
    previousScore: number,
    currentScore: number,
    sessionId: string
  ): Promise<void>;
}

/** Aggregated adapter dependencies for DI. */
export type OnboardingAdapterDependencies = {
  aiBrain?: IAiBrainOnboardingAdapter;
  certification?: ICertificationOnboardingAdapter;
  learningWorkflow?: ILearningWorkflowOnboardingAdapter;
  questionEngine?: IQuestionEngineOnboardingAdapter;
  uploadCenter?: IUploadCenterOnboardingAdapter;
  platform?: IPlatformOnboardingAdapter;
};
