/**
 * Universal Content Engine — enumerated domain values.
 * Uses const objects (not TS enum) for tree-shaking and string-literal inference.
 */

/** Supported import source formats (future parsers plug in per format). */
export const ContentSource = {
  PDF: "pdf",
  DOCX: "docx",
  PPTX: "pptx",
  IMAGE: "image",
  TEXT: "text",
  MARKDOWN: "markdown",
  URL: "url",
  VIDEO_TRANSCRIPT: "video_transcript",
  AUDIO_TRANSCRIPT: "audio_transcript",
} as const;

export type ContentSource =
  (typeof ContentSource)[keyof typeof ContentSource];

/** Structured entity kinds produced by the content pipeline. */
export const ContentType = {
  COURSE: "course",
  CHAPTER: "chapter",
  LESSON: "lesson",
  TOPIC: "topic",
  QUESTION: "question",
  FLASHCARD: "flashcard",
  SUMMARY: "summary",
  KEYWORD: "keyword",
  MIND_MAP_NODE: "mind_map_node",
  KNOWLEDGE_GRAPH: "knowledge_graph",
  LEARNING_RESOURCE: "learning_resource",
} as const;

export type ContentType = (typeof ContentType)[keyof typeof ContentType];

/** Content visibility and ownership tier. */
export const ContentVisibility = {
  PRIVATE: "private",
  COMMUNITY: "community",
  OFFICIAL: "official",
} as const;

export type ContentVisibility =
  (typeof ContentVisibility)[keyof typeof ContentVisibility];

/** Educational context — certification, university, school, or custom. */
export const EducationContext = {
  CERTIFICATION: "certification",
  UNIVERSITY: "university",
  SCHOOL: "school",
  PROFESSIONAL: "professional",
  LANGUAGE: "language",
  CUSTOM: "custom",
} as const;

export type EducationContext =
  (typeof EducationContext)[keyof typeof EducationContext];

/** Pipeline stage identifiers. */
export const PipelineStage = {
  IMPORT: "import",
  VALIDATE: "validate",
  PARSE: "parse",
  EXTRACT: "extract",
  CLASSIFY: "classify",
  TRANSFORM: "transform",
  STORE: "store",
  PUBLISH: "publish",
} as const;

export type PipelineStage =
  (typeof PipelineStage)[keyof typeof PipelineStage];

/** Target learning outputs an imported document can be transformed into. */
export const LearningOutputType = {
  INTERACTIVE_COURSE: "interactive_course",
  QUESTION_BANK: "question_bank",
  FLASHCARDS: "flashcards",
  SUMMARIES: "summaries",
  MOCK_EXAMS: "mock_exams",
  AI_TUTOR_KNOWLEDGE: "ai_tutor_knowledge",
  ANALYTICS: "analytics",
  STUDY_PLANS: "study_plans",
} as const;

export type LearningOutputType =
  (typeof LearningOutputType)[keyof typeof LearningOutputType];

/** Lifecycle status for imported content through the pipeline. */
export const ImportStatus = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  PARTIAL: "partial",
} as const;

export type ImportStatus =
  (typeof ImportStatus)[keyof typeof ImportStatus];

/** Question formats for assessment content. */
export const QuestionFormat = {
  MULTIPLE_CHOICE: "multiple_choice",
  TRUE_FALSE: "true_false",
  SHORT_ANSWER: "short_answer",
  ESSAY: "essay",
  FILL_BLANK: "fill_blank",
  MATCHING: "matching",
} as const;

export type QuestionFormat =
  (typeof QuestionFormat)[keyof typeof QuestionFormat];

/** Difficulty levels for questions and flashcards. */
export const DifficultyLevel = {
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
} as const;

export type DifficultyLevel =
  (typeof DifficultyLevel)[keyof typeof DifficultyLevel];
