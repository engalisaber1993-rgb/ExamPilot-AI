/**
 * Enterprise AI Tutor Platform — cross-engine adapter contracts.
 * Adapters consume existing engines without modifying them.
 */

import type {
  BrainContext,
  BrainOutput,
  ReadinessAssessment,
  StudentProfile,
} from "@/types/ai-brain";
import type {
  Certification,
  CertificationHierarchy,
  Domain,
  ExamBlueprint,
  LearningOutcome,
  Topic,
} from "@/types/certification-management";
import type { KnowledgeGraph } from "@/types/content";
import type { WorkflowContext, WorkflowOutput } from "@/types/learning-workflow";
import type {
  EnterpriseQuestion,
  IQuestionEngine,
  QuestionAttemptRecord,
} from "@/types/question-engine";
import type { AiTutorServiceResult } from "./result";
import type { TutorContext } from "./context";

/** AI Brain adapter — learner intelligence and readiness signals. */
export interface IAiBrainTutorAdapter {
  buildBrainContext(context: TutorContext): BrainContext;
  analyze(context: BrainContext): BrainOutput;
  assessReadiness(
    userId: string,
    certificationId: string
  ): Promise<AiTutorServiceResult<ReadinessAssessment>>;
  getStudentProfile(userId: string): Promise<AiTutorServiceResult<StudentProfile>>;
  extractWeakTopics(attempts: QuestionAttemptRecord[]): string[];
  extractStrongTopics(attempts: QuestionAttemptRecord[]): string[];
}

/** Question Engine adapter — question retrieval and explanation data. */
export interface IQuestionEngineTutorAdapter {
  getEngine(): IQuestionEngine;
  getQuestion(questionId: string): Promise<AiTutorServiceResult<EnterpriseQuestion>>;
  getQuestions(questionIds: string[]): Promise<AiTutorServiceResult<EnterpriseQuestion[]>>;
  getRelatedQuestions(
    questionId: string,
    limit?: number
  ): Promise<AiTutorServiceResult<EnterpriseQuestion[]>>;
  getRecentAttempts(
    userId: string,
    certificationId: string,
    limit?: number
  ): Promise<AiTutorServiceResult<QuestionAttemptRecord[]>>;
}

/** Content Engine adapter — knowledge graph and learning resources. */
export interface IContentEngineTutorAdapter {
  getKnowledgeGraph(
    certificationId: string
  ): Promise<AiTutorServiceResult<KnowledgeGraph | null>>;
  getRelatedResources(
    topicId: string,
    limit?: number
  ): Promise<AiTutorServiceResult<Array<{ id: string; title: string; type: string; url?: string }>>>;
  getRelatedFlashcards(
    topicId: string,
    limit?: number
  ): Promise<AiTutorServiceResult<Array<{ id: string; front: string; back?: string }>>>;
}

/** Learning Workflow adapter — workflow context and scheduling signals. */
export interface ILearningWorkflowTutorAdapter {
  buildWorkflowContext(
    userId: string,
    certificationId: string
  ): Promise<AiTutorServiceResult<WorkflowContext>>;
  orchestrateWorkflow(
    context: WorkflowContext
  ): Promise<AiTutorServiceResult<WorkflowOutput>>;
  calculateReviewDate(
    topicId: string,
    accuracy: number,
    lastStudiedAt?: string
  ): string;
}

/** Certification Management adapter — hierarchy and blueprint resolution. */
export interface ICertificationTutorAdapter {
  getCertification(
    certificationId: string
  ): Promise<AiTutorServiceResult<Certification>>;
  getHierarchy(
    certificationId: string
  ): Promise<AiTutorServiceResult<CertificationHierarchy>>;
  getDomain(domainId: string): Promise<AiTutorServiceResult<Domain>>;
  getTopic(topicId: string): Promise<AiTutorServiceResult<Topic>>;
  resolveBlueprintForTopic(
    certificationId: string,
    topicId: string
  ): Promise<AiTutorServiceResult<ExamBlueprint | null>>;
  resolveLearningOutcome(
    certificationId: string,
    topicId: string
  ): Promise<AiTutorServiceResult<LearningOutcome | null>>;
  resolveLocalizedText(
    content: { defaultLocale: string; translations: Record<string, string | undefined> },
    locale: string
  ): string;
}

/** Aggregated adapter dependencies for DI. */
export type AiTutorAdapterDependencies = {
  aiBrain?: IAiBrainTutorAdapter;
  questionEngine?: IQuestionEngineTutorAdapter;
  contentEngine?: IContentEngineTutorAdapter;
  learningWorkflow?: ILearningWorkflowTutorAdapter;
  certification?: ICertificationTutorAdapter;
};
