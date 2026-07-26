/**
 * Platform Integration Layer — shared event payloads.
 */

import type { BrainOutput } from "@/types/ai-brain";
import type { LearningResource } from "@/types/content";
import type { EnterpriseQuestion } from "@/types/question-engine";
import type { UploadLearningResource, UploadPipelineResult } from "@/types/upload-center";
import type { AiProcessingResult } from "@/types/ai-processing-engine";
import type { WorkflowOutput } from "@/types/learning-workflow";
import type { PlatformEventType } from "./enums";

export type PlatformEventBase = {
  eventId: string;
  sessionId: string;
  userId: string;
  certificationId?: string;
  occurredAt: string;
};

export type UserCreatedEvent = PlatformEventBase & {
  type: PlatformEventType.USER_CREATED;
  payload: { userId: string; email?: string };
};

export type ProgramSelectedEvent = PlatformEventBase & {
  type: PlatformEventType.PROGRAM_SELECTED;
  payload: { certificationId: string; programName?: string };
};

export type UploadCompletedEvent = PlatformEventBase & {
  type: PlatformEventType.UPLOAD_COMPLETED;
  payload: {
    uploadId: string;
    resource?: UploadLearningResource;
    pipelineResult?: UploadPipelineResult;
  };
};

export type ProcessingCompletedEvent = PlatformEventBase & {
  type: PlatformEventType.PROCESSING_COMPLETED;
  payload: {
    processingId: string;
    resourceId: string;
    result?: AiProcessingResult;
  };
};

export type ContentPublishedEvent = PlatformEventBase & {
  type: PlatformEventType.CONTENT_PUBLISHED;
  payload: { resourceId: string; resource?: LearningResource };
};

export type QuestionsGeneratedEvent = PlatformEventBase & {
  type: PlatformEventType.QUESTIONS_GENERATED;
  payload: { questionIds: string[]; count: number; questions?: EnterpriseQuestion[] };
};

export type FlashcardsGeneratedEvent = PlatformEventBase & {
  type: PlatformEventType.FLASHCARDS_GENERATED;
  payload: { resourceId: string; count: number };
};

export type MockExamGeneratedEvent = PlatformEventBase & {
  type: PlatformEventType.MOCK_EXAM_GENERATED;
  payload: { examId: string; questionCount: number };
};

export type WorkflowUpdatedEvent = PlatformEventBase & {
  type: PlatformEventType.WORKFLOW_UPDATED;
  payload: { workflowOutput?: WorkflowOutput };
};

export type ReadinessChangedEvent = PlatformEventBase & {
  type: PlatformEventType.READINESS_CHANGED;
  payload: { previousScore: number; currentScore: number; brainOutput?: BrainOutput };
};

export type MissionCompletedEvent = PlatformEventBase & {
  type: PlatformEventType.MISSION_COMPLETED;
  payload: { missionId: string; xpEarned?: number };
};

export type ExamCompletedEvent = PlatformEventBase & {
  type: PlatformEventType.EXAM_COMPLETED;
  payload: { examId: string; score: number; maxScore: number };
};

export type SubscriptionChangedEvent = PlatformEventBase & {
  type: PlatformEventType.SUBSCRIPTION_CHANGED;
  payload: { planId: string; status: string };
};

export type PaymentCompletedEvent = PlatformEventBase & {
  type: PlatformEventType.PAYMENT_COMPLETED;
  payload: { paymentId: string; amount: number; currency: string };
};

/** Discriminated union of all platform events. */
export type PlatformEvent =
  | UserCreatedEvent
  | ProgramSelectedEvent
  | UploadCompletedEvent
  | ProcessingCompletedEvent
  | ContentPublishedEvent
  | QuestionsGeneratedEvent
  | FlashcardsGeneratedEvent
  | MockExamGeneratedEvent
  | WorkflowUpdatedEvent
  | ReadinessChangedEvent
  | MissionCompletedEvent
  | ExamCompletedEvent
  | SubscriptionChangedEvent
  | PaymentCompletedEvent;

export type PlatformEventPayloadMap = {
  [PlatformEventType.USER_CREATED]: UserCreatedEvent["payload"];
  [PlatformEventType.PROGRAM_SELECTED]: ProgramSelectedEvent["payload"];
  [PlatformEventType.UPLOAD_COMPLETED]: UploadCompletedEvent["payload"];
  [PlatformEventType.PROCESSING_COMPLETED]: ProcessingCompletedEvent["payload"];
  [PlatformEventType.CONTENT_PUBLISHED]: ContentPublishedEvent["payload"];
  [PlatformEventType.QUESTIONS_GENERATED]: QuestionsGeneratedEvent["payload"];
  [PlatformEventType.FLASHCARDS_GENERATED]: FlashcardsGeneratedEvent["payload"];
  [PlatformEventType.MOCK_EXAM_GENERATED]: MockExamGeneratedEvent["payload"];
  [PlatformEventType.WORKFLOW_UPDATED]: WorkflowUpdatedEvent["payload"];
  [PlatformEventType.READINESS_CHANGED]: ReadinessChangedEvent["payload"];
  [PlatformEventType.MISSION_COMPLETED]: MissionCompletedEvent["payload"];
  [PlatformEventType.EXAM_COMPLETED]: ExamCompletedEvent["payload"];
  [PlatformEventType.SUBSCRIPTION_CHANGED]: SubscriptionChangedEvent["payload"];
  [PlatformEventType.PAYMENT_COMPLETED]: PaymentCompletedEvent["payload"];
};

export type PlatformEventHandler<T extends PlatformEvent = PlatformEvent> = (
  event: T
) => void | Promise<void>;
