/**
 * Universal Content Engine — mock fixtures.
 * Demonstrates multi-program, certification-agnostic content import.
 */

import type {
  ContentImportRequest,
  Course,
  ExtractedContent,
  LearningResource,
} from "@/types/content";
import {
  ContentSource,
  ContentVisibility,
  DifficultyLevel,
  EducationContext,
  LearningOutputType,
  QuestionFormat,
} from "@/types/content";

// ── Sample Programs (not hardcoded to CFM) ──────────────────────────────

export const mockPrograms = {
  pmp: {
    id: "pmp",
    name: "Project Management Professional",
    context: EducationContext.CERTIFICATION,
  },
  cs101: {
    id: "cs101",
    name: "Introduction to Computer Science",
    context: EducationContext.UNIVERSITY,
  },
  biologyGcse: {
    id: "biology-gcse",
    name: "GCSE Biology",
    context: EducationContext.SCHOOL,
  },
} as const;

// ── Sample Import Requests ──────────────────────────────────────────────

export const mockImportRequests: Record<string, ContentImportRequest> = {
  pmpMarkdown: {
    source: ContentSource.MARKDOWN,
    payload: `# Project Integration Management

## Develop Project Charter
The project charter formally authorizes a project and documents initial requirements.

## Identify Stakeholders
Stakeholder identification is an ongoing process throughout the project lifecycle.

## Project Management Plan
The project management plan consolidates subsidiary plans and baselines.`,
    filename: "pmp-integration.md",
    visibility: ContentVisibility.OFFICIAL,
    educationContext: EducationContext.CERTIFICATION,
    programId: mockPrograms.pmp.id,
    programName: mockPrograms.pmp.name,
    language: "en",
    tags: ["pmp", "integration", "pmbook"],
    targetOutputs: [
      LearningOutputType.INTERACTIVE_COURSE,
      LearningOutputType.FLASHCARDS,
      LearningOutputType.QUESTION_BANK,
    ],
  },
  cs101Text: {
    source: ContentSource.TEXT,
    payload: `Algorithms and Data Structures

Binary Search Trees
A binary search tree is a node-based data structure where each node has at most two children.

Time Complexity
Big O notation describes the upper bound of algorithm runtime.`,
    filename: "cs101-algorithms.txt",
    visibility: ContentVisibility.COMMUNITY,
    educationContext: EducationContext.UNIVERSITY,
    programId: mockPrograms.cs101.id,
    programName: mockPrograms.cs101.name,
    language: "en",
    tags: ["computer-science", "algorithms"],
    targetOutputs: [
      LearningOutputType.INTERACTIVE_COURSE,
      LearningOutputType.AI_TUTOR_KNOWLEDGE,
      LearningOutputType.STUDY_PLANS,
    ],
  },
  biologyPrivate: {
    source: ContentSource.PDF,
    payload: "Cell Structure\nMitochondria are the powerhouse of the cell.\nPhotosynthesis converts light energy to chemical energy.",
    filename: "biology-notes.pdf",
    mimeType: "application/pdf",
    visibility: ContentVisibility.PRIVATE,
    educationContext: EducationContext.SCHOOL,
    programId: mockPrograms.biologyGcse.id,
    programName: mockPrograms.biologyGcse.name,
    authorId: "user-demo-001",
    language: "en",
    tags: ["biology", "cells"],
    targetOutputs: [
      LearningOutputType.FLASHCARDS,
      LearningOutputType.SUMMARIES,
      LearningOutputType.MOCK_EXAMS,
    ],
  },
};

// ── Pre-built Course Skeleton ───────────────────────────────────────────

export const mockCourse: Course = {
  id: "course-mock-pmp-001",
  title: "PMP Integration Management",
  description: "Mock course derived from markdown import",
  programId: mockPrograms.pmp.id,
  programName: mockPrograms.pmp.name,
  chapterIds: ["chapter-mock-001"],
};

export const mockExtractedContent: ExtractedContent = {
  importId: "import-mock-001",
  courses: [mockCourse],
  chapters: [
    {
      id: "chapter-mock-001",
      courseId: mockCourse.id,
      title: "Integration Management",
      order: 1,
      lessonIds: ["lesson-mock-001", "lesson-mock-002"],
    },
  ],
  lessons: [
    {
      id: "lesson-mock-001",
      chapterId: "chapter-mock-001",
      courseId: mockCourse.id,
      title: "Develop Project Charter",
      content: "The project charter formally authorizes a project.",
      order: 1,
      topicIds: ["topic-mock-001"],
    },
    {
      id: "lesson-mock-002",
      chapterId: "chapter-mock-001",
      courseId: mockCourse.id,
      title: "Identify Stakeholders",
      content: "Stakeholder identification is an ongoing process.",
      order: 2,
      topicIds: ["topic-mock-002"],
    },
  ],
  topics: [
    {
      id: "topic-mock-001",
      lessonId: "lesson-mock-001",
      courseId: mockCourse.id,
      name: "Project Charter",
      keywords: ["authorization", "requirements", "sponsor"],
    },
    {
      id: "topic-mock-002",
      lessonId: "lesson-mock-002",
      courseId: mockCourse.id,
      name: "Stakeholder Analysis",
      keywords: ["stakeholders", "engagement", "communication"],
    },
  ],
  questions: [
    {
      id: "question-mock-001",
      topicId: "topic-mock-001",
      courseId: mockCourse.id,
      stem: "What document formally authorizes a project?",
      format: QuestionFormat.MULTIPLE_CHOICE,
      options: ["Project Charter", "Scope Statement", "WBS", "Risk Register"],
      correctAnswer: "Project Charter",
      explanation: "The project charter is the document that formally authorizes the project.",
      difficulty: DifficultyLevel.MEDIUM,
      tags: ["pmp", "integration"],
    },
  ],
  flashcards: [
    {
      id: "flashcard-mock-001",
      topicId: "topic-mock-001",
      courseId: mockCourse.id,
      front: "What is a Project Charter?",
      back: "A document that formally authorizes a project and documents initial requirements.",
      difficulty: DifficultyLevel.EASY,
      tags: ["pmp"],
    },
  ],
  summaries: [
    {
      id: "summary-mock-001",
      sourceId: "lesson-mock-001",
      sourceType: "lesson",
      title: "Project Charter Summary",
      body: "The project charter formally authorizes a project and documents initial requirements.",
      keyPoints: ["Formal authorization", "Initial requirements", "Sponsor sign-off"],
      wordCount: 12,
    },
  ],
  keywords: [
    {
      id: "keyword-mock-001",
      term: "Project Charter",
      definition: "Document that formally authorizes a project",
      topicId: "topic-mock-001",
      courseId: mockCourse.id,
      relevance: 0.95,
    },
  ],
  mindMapNodes: [
    {
      id: "mindmap-mock-root",
      label: "Integration Management",
      parentId: null,
      childrenIds: ["mindmap-mock-001", "mindmap-mock-002"],
      depth: 0,
    },
    {
      id: "mindmap-mock-001",
      label: "Project Charter",
      parentId: "mindmap-mock-root",
      childrenIds: [],
      topicId: "topic-mock-001",
      depth: 1,
    },
    {
      id: "mindmap-mock-002",
      label: "Stakeholder Analysis",
      parentId: "mindmap-mock-root",
      childrenIds: [],
      topicId: "topic-mock-002",
      depth: 1,
    },
  ],
  knowledgeGraphs: [
    {
      id: "kg-mock-001",
      courseId: mockCourse.id,
      title: "PMP Integration Knowledge Graph",
      nodes: [
        { id: "kg-node-001", label: "Project Charter", topicId: "topic-mock-001", entityType: "concept" },
        { id: "kg-node-002", label: "Stakeholder Analysis", topicId: "topic-mock-002", entityType: "concept" },
      ],
      relations: [
        {
          id: "kg-rel-001",
          sourceNodeId: "kg-node-001",
          targetNodeId: "kg-node-002",
          type: "prerequisite",
          weight: 0.8,
        },
      ],
      version: "1.0.0",
      createdAt: "2026-07-25T08:00:00.000Z",
      updatedAt: "2026-07-25T08:00:00.000Z",
    },
  ],
  extractedAt: "2026-07-25T08:00:00.000Z",
};

/** Visibility-tier examples for publish filtering demos */
export const mockVisibilityExamples: Record<
  "private" | "community" | "official",
  ContentVisibility
> = {
  private: ContentVisibility.PRIVATE,
  community: ContentVisibility.COMMUNITY,
  official: ContentVisibility.OFFICIAL,
};

/** Placeholder for pre-built learning resources (populated by pipeline runs) */
export const mockLearningResources: LearningResource[] = [];
