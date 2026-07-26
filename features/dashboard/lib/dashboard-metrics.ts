import { cfmService } from "@/services/certifications/cfm";
import type { StudyPlanItem } from "@/types";

export function getDaysUntilExam(examDate: string): number {
  const exam = new Date(examDate);
  return Math.ceil((exam.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function formatExamDate(examDate: string): string {
  return new Date(examDate).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getPassProbability(readinessScore: number, trend: number): number {
  return Math.min(95, Math.max(5, Math.round(readinessScore * 0.88 + trend * 0.5)));
}

export function getAccuracy(): number {
  const topics = cfmService.getTopics();
  if (topics.length === 0) return 0;

  const totalAnswered = topics.reduce((sum, t) => sum + t.questionsAnswered, 0);
  if (totalAnswered === 0) return 0;

  const weightedMastery = topics.reduce(
    (sum, t) => sum + t.mastery * t.questionsAnswered,
    0
  );
  return Math.round(weightedMastery / totalAnswered);
}

export function getXpEarned(): number {
  const stats = cfmService.getDashboardStats();
  return (
    stats.questionsAnswered * 8 +
    stats.studyStreak * 100 +
    stats.mockExamsCompleted * 500
  );
}

export function isSameDay(dateStr: string, reference = new Date()): boolean {
  const date = new Date(dateStr);
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

export function getTodaysStudyPlan(): StudyPlanItem[] {
  return cfmService
    .getUpcomingStudyPlan()
    .filter((item) => isSameDay(item.scheduledAt));
}

export function getTodaysPlanMetrics(items: StudyPlanItem[]) {
  const totalMinutes = items.reduce((sum, item) => sum + item.duration, 0);
  const completedCount = items.filter((item) => item.completed).length;
  const lessonCount = items.filter((item) =>
    /module|study|deep dive|framework/i.test(item.title)
  ).length;
  const practiceCount = items.filter((item) =>
    /practice|drill|questions/i.test(item.title)
  ).length;
  const estimatedQuestions = practiceCount * 25 + lessonCount * 10;

  return {
    totalMinutes,
    completedCount,
    totalCount: items.length,
    progress: items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0,
    lessonCount: lessonCount || Math.max(1, Math.ceil(items.length / 2)),
    practiceQuestions: estimatedQuestions || 25,
  };
}

export function getNextMockExamPlan() {
  const planItems = cfmService.getUpcomingStudyPlan();
  const mockFromPlan = planItems.find((item) =>
    /mock exam/i.test(item.title)
  );

  if (mockFromPlan) {
    return {
      title: mockFromPlan.title,
      scheduledAt: mockFromPlan.scheduledAt,
      duration: mockFromPlan.duration,
      topic: mockFromPlan.topic,
    };
  }

  const mockExams = cfmService.getMockExams();
  const nextMock = mockExams.find((exam) => exam.attempts === 0) ?? mockExams[0];

  return {
    title: nextMock.title,
    scheduledAt: planItems[0]?.scheduledAt ?? new Date().toISOString(),
    duration: nextMock.duration,
    topic: "Full CFM Simulation",
    questions: nextMock.questions,
    difficulty: nextMock.difficulty,
  };
}
