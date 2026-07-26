/**
 * Universal Content Engine — hierarchical learning entity types.
 * Certification-agnostic: works for any exam, course, or subject.
 */

import type { DifficultyLevel, QuestionFormat } from "./enums";

/** Top-level structured course container. */
export type Course = {
  id: string;
  title: string;
  description: string;
  /** External program identifier — e.g. "pmp", "cs101", "biology-gcse" */
  programId: string;
  programName: string;
  chapterIds: string[];
  metadata?: Record<string, unknown>;
};

/** Major section within a course. */
export type Chapter = {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  lessonIds: string[];
};

/** Teachable unit — lesson, lecture, or module segment. */
export type Lesson = {
  id: string;
  chapterId: string;
  courseId: string;
  title: string;
  content: string;
  order: number;
  durationMinutes?: number;
  topicIds: string[];
};

/** Atomic knowledge unit within a lesson or domain. */
export type Topic = {
  id: string;
  lessonId?: string;
  courseId: string;
  name: string;
  description?: string;
  keywords: string[];
  /** 0–100 mastery placeholder for downstream analytics */
  mastery?: number;
};

/** Assessment item extracted or generated from source material. */
export type Question = {
  id: string;
  topicId: string;
  courseId: string;
  stem: string;
  format: QuestionFormat;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  difficulty: DifficultyLevel;
  tags: string[];
};

/** Spaced-repetition card derived from source content. */
export type Flashcard = {
  id: string;
  topicId: string;
  courseId: string;
  front: string;
  back: string;
  difficulty: DifficultyLevel;
  tags: string[];
};

/** Condensed overview of a lesson, chapter, or topic. */
export type Summary = {
  id: string;
  sourceId: string;
  sourceType: "lesson" | "chapter" | "topic" | "course";
  title: string;
  body: string;
  keyPoints: string[];
  wordCount: number;
};

/** Extracted term or concept with optional definition. */
export type Keyword = {
  id: string;
  term: string;
  definition?: string;
  topicId?: string;
  courseId: string;
  relevance: number;
};

/** Node in a hierarchical mind map representation. */
export type MindMapNode = {
  id: string;
  label: string;
  parentId: string | null;
  childrenIds: string[];
  topicId?: string;
  depth: number;
};
