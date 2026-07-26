/**
 * Platform Integration Layer — shared enumerations.
 */

/** Registered platform engine identifiers. */
export enum PlatformEngineId {
  AUTHENTICATION = "authentication",
  ENTERPRISE_DATABASE = "enterpriseDatabase",
  AI_BRAIN = "aiBrain",
  UPLOAD_CENTER = "uploadCenter",
  AI_PROCESSING = "aiProcessing",
  CONTENT_ENGINE = "contentEngine",
  QUESTION_ENGINE = "questionEngine",
  LEARNING_WORKFLOW = "learningWorkflow",
}

/** Canonical platform event names for the event bus. */
export enum PlatformEventType {
  USER_CREATED = "UserCreated",
  PROGRAM_SELECTED = "ProgramSelected",
  UPLOAD_COMPLETED = "UploadCompleted",
  PROCESSING_COMPLETED = "ProcessingCompleted",
  CONTENT_PUBLISHED = "ContentPublished",
  QUESTIONS_GENERATED = "QuestionsGenerated",
  FLASHCARDS_GENERATED = "FlashcardsGenerated",
  MOCK_EXAM_GENERATED = "MockExamGenerated",
  WORKFLOW_UPDATED = "WorkflowUpdated",
  READINESS_CHANGED = "ReadinessChanged",
  MISSION_COMPLETED = "MissionCompleted",
  EXAM_COMPLETED = "ExamCompleted",
  SUBSCRIPTION_CHANGED = "SubscriptionChanged",
  PAYMENT_COMPLETED = "PaymentCompleted",
}

/** Integration route identifiers — maps engine-to-engine connections. */
export enum PlatformRouteId {
  AUTH_TO_DASHBOARD = "authToDashboard",
  DASHBOARD_TO_WORKFLOW = "dashboardToWorkflow",
  UPLOAD_TO_PROCESSING = "uploadToProcessing",
  PROCESSING_TO_CONTENT = "processingToContent",
  CONTENT_TO_QUESTION = "contentToQuestion",
  QUESTION_TO_BRAIN = "questionToBrain",
  BRAIN_TO_WORKFLOW = "brainToWorkflow",
  WORKFLOW_TO_DASHBOARD = "workflowToDashboard",
  DASHBOARD_TO_ANALYTICS = "dashboardToAnalytics",
  ANALYTICS_TO_BRAIN = "analyticsToBrain",
}

/** Platform lifecycle phases aligned with the student journey. */
export enum PlatformLifecyclePhase {
  INITIALIZING = "initializing",
  AUTHENTICATED = "authenticated",
  PROGRAM_SELECTED = "programSelected",
  DASHBOARD_READY = "dashboardReady",
  UPLOADING = "uploading",
  PROCESSING = "processing",
  CONTENT_READY = "contentReady",
  QUESTIONS_READY = "questionsReady",
  WORKFLOW_ACTIVE = "workflowActive",
  ANALYTICS_SYNCED = "analyticsSynced",
  SHUTDOWN = "shutdown",
}

/** Platform integration error codes. */
export enum PlatformErrorCode {
  ENGINE_NOT_REGISTERED = "ENGINE_NOT_REGISTERED",
  ROUTE_NOT_FOUND = "ROUTE_NOT_FOUND",
  CONTEXT_NOT_FOUND = "CONTEXT_NOT_FOUND",
  DEPENDENCY_UNRESOLVED = "DEPENDENCY_UNRESOLVED",
  LIFECYCLE_INVALID = "LIFECYCLE_INVALID",
  INTEGRATION_FAILED = "INTEGRATION_FAILED",
  VALIDATION_FAILED = "VALIDATION_FAILED",
}
