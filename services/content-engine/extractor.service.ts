/**
 * Universal Content Engine — extract stage.
 * Pulls typed entities (courses, lessons, questions, etc.) from parsed documents.
 * Uses heuristic extraction until AI parsing is implemented.
 */

import type {
  Course,
  Chapter,
  Lesson,
  Topic,
  Question,
  Flashcard,
  Summary,
  Keyword,
  MindMapNode,
  KnowledgeGraph,
  ExtractedContent,
  ParsedDocument,
  ParsedSection,
  StageResult,
} from "@/types/content";
import {
  DifficultyLevel,
  PipelineStage,
  QuestionFormat,
} from "@/types/content";

function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function sectionToTopic(
  section: ParsedSection,
  courseId: string,
  lessonId: string
): Topic {
  return {
    id: generateId("topic"),
    lessonId,
    courseId,
    name: section.title,
    description: section.content,
    keywords: section.content
      .split(/\s+/)
      .filter((w) => w.length > 5)
      .slice(0, 5),
  };
}

export const extractorService = {
  /**
   * Extract structured entities from a parsed document.
   * Produces a minimal course hierarchy plus placeholder assessments.
   */
  extract(
    parsed: ParsedDocument,
    programId: string,
    programName: string
  ): StageResult<ExtractedContent> {
    const start = Date.now();
    const courseId = generateId("course");

    const course: Course = {
      id: courseId,
      title: parsed.title,
      description: `Extracted from import ${parsed.importId}`,
      programId,
      programName,
      chapterIds: [],
    };

    const chapterId = generateId("chapter");
    const chapter: Chapter = {
      id: chapterId,
      courseId,
      title: "Chapter 1",
      order: 1,
      lessonIds: [],
    };
    course.chapterIds.push(chapterId);

    const lessons: Lesson[] = [];
    const topics: Topic[] = [];
    const questions: Question[] = [];
    const flashcards: Flashcard[] = [];
    const summaries: Summary[] = [];
    const keywords: Keyword[] = [];
    const mindMapNodes: MindMapNode[] = [];

    parsed.sections.forEach((section, index) => {
      const lessonId = generateId("lesson");
      const lesson: Lesson = {
        id: lessonId,
        chapterId,
        courseId,
        title: section.title || `Lesson ${index + 1}`,
        content: section.content,
        order: index + 1,
        topicIds: [],
      };

      const topic = sectionToTopic(section, courseId, lessonId);
      lesson.topicIds.push(topic.id);
      topics.push(topic);

      flashcards.push({
        id: generateId("flashcard"),
        topicId: topic.id,
        courseId,
        front: topic.name,
        back: section.content.slice(0, 200),
        difficulty: DifficultyLevel.MEDIUM,
        tags: [programId],
      });

      summaries.push({
        id: generateId("summary"),
        sourceId: lessonId,
        sourceType: "lesson",
        title: lesson.title,
        body: section.content,
        keyPoints: [section.title],
        wordCount: section.content.split(/\s+/).length,
      });

      keywords.push({
        id: generateId("keyword"),
        term: section.title,
        definition: section.content.slice(0, 100),
        topicId: topic.id,
        courseId,
        relevance: 0.8,
      });

      mindMapNodes.push({
        id: generateId("mindmap"),
        label: section.title,
        parentId: index === 0 ? null : mindMapNodes[0]?.id ?? null,
        childrenIds: [],
        topicId: topic.id,
        depth: index === 0 ? 0 : 1,
      });

      questions.push({
        id: generateId("question"),
        topicId: topic.id,
        courseId,
        stem: `What is the main concept of "${section.title}"?`,
        format: QuestionFormat.SHORT_ANSWER,
        correctAnswer: section.title,
        difficulty: DifficultyLevel.MEDIUM,
        tags: [programId],
      });

      lessons.push(lesson);
      chapter.lessonIds.push(lessonId);
    });

    const rootNode = mindMapNodes[0];
    if (rootNode) {
      rootNode.childrenIds = mindMapNodes.slice(1).map((n) => n.id);
    }

    const knowledgeGraphs: KnowledgeGraph[] = [
      {
        id: generateId("kg"),
        courseId,
        title: `${parsed.title} Knowledge Graph`,
        nodes: topics.map((t) => ({
          id: generateId("kg-node"),
          label: t.name,
          topicId: t.id,
          entityType: "topic" as const,
        })),
        relations: topics.slice(1).map((t, i) => ({
          id: generateId("kg-rel"),
          sourceNodeId: topics[i]?.id ?? t.id,
          targetNodeId: t.id,
          type: "related" as const,
          weight: 0.5,
        })),
        version: "1.0.0",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    const extracted: ExtractedContent = {
      importId: parsed.importId,
      courses: [course],
      chapters: [chapter],
      lessons,
      topics,
      questions,
      flashcards,
      summaries,
      keywords,
      mindMapNodes,
      knowledgeGraphs,
      extractedAt: new Date().toISOString(),
    };

    return {
      stage: PipelineStage.EXTRACT,
      success: true,
      data: extracted,
      errors: [],
      warnings:
        parsed.sections.length === 0
          ? ["No sections found — minimal course skeleton created"]
          : [],
      durationMs: Date.now() - start,
    };
  },
} as const;
