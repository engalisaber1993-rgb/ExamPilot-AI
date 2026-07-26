/**
 * Enterprise Live Dashboard — orchestrator.
 * Aggregates data from AI Brain, Learning Workflow, Question Engine,
 * Content Engine, AI Tutor, Certification Management, Analytics, and Upload Center.
 */

import { ROUTES } from "@/constants/routes";
import { DashboardErrorCode, TrendDirection } from "@/types/dashboard/enums";
import type {
  CoachRecommendation,
  LiveDashboardSnapshot,
} from "@/types/dashboard/models";
import {
  createDashboardError,
  dashboardFailure,
  dashboardSuccess,
} from "@/types/dashboard/result";
import type { DashboardServiceResult } from "@/types/dashboard/result";
import type { DashboardContext } from "@/types/dashboard/state";
import type { IDashboardOrchestrator } from "@/types/dashboard/services";
import {
  computeXpLevel,
  daysBetween,
  getLevelName,
  getPassProbability,
  mapTrend,
  nowIso,
} from "../utils/dashboard.utils";
import {
  cfmService,
  fetchPlatformData,
  fetchUploadList,
} from "../adapters/platform.adapter";
import type { DashboardPlatformData } from "../adapters/platform.adapter.types";

function isSameDay(dateStr: string, reference = new Date()): boolean {
  const date = new Date(dateStr);
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

function buildSnapshotFromPlatform(
  context: DashboardContext,
  platform: DashboardPlatformData
): LiveDashboardSnapshot {
  const profile = cfmService.getUserProfile();
  const stats = cfmService.getDashboardStats();
  const topics = cfmService.getTopics();
  const weakTopics = cfmService.getWeakTopics();
  const strongTopics = cfmService.getStrongTopics();
  const flashcards = cfmService.getFlashcards();
  const mockExams = cfmService.getMockExams();
  const achievements = cfmService.getAchievements();
  const activities = cfmService.getRecentActivity();
  const studyPlan = cfmService.getUpcomingStudyPlan();
  const analytics = cfmService.getAnalytics();
  const modules = cfmService.getStudyModules();
  const domains = cfmService.getDomains();

  const { brainOutput, workflowOutput } = platform;
  const readiness = brainOutput.readiness;
  const progress = brainOutput.progressAnalysis;
  const recommendations = brainOutput.recommendations;

  const daysUntilExam = daysBetween(nowIso(), profile.examDate);
  const passProb = getPassProbability(stats.readinessScore, stats.readinessTrend);
  const firstName = profile.name.split(" ")[0] ?? profile.name;

  const todaysPlan = studyPlan.filter((item) => isSameDay(item.scheduledAt));
  const completedCount = todaysPlan.filter((i) => i.completed).length;
  const totalMinutes = todaysPlan.reduce((s, i) => s + i.duration, 0);
  const lessonCount = todaysPlan.filter((i) =>
    /module|study|deep dive|framework/i.test(i.title)
  ).length;
  const practiceCount = todaysPlan.filter((i) =>
    /practice|drill|questions/i.test(i.title)
  ).length;
  const practiceQuestions = practiceCount * 25 + lessonCount * 10 || 25;
  const xpEarned = practiceQuestions * 10 + lessonCount * 50;

  const totalAnswered = topics.reduce((s, t) => s + t.questionsAnswered, 0);
  const weightedMastery = topics.reduce(
    (s, t) => s + t.mastery * t.questionsAnswered,
    0
  );
  const accuracy = totalAnswered > 0 ? Math.round(weightedMastery / totalAnswered) : 0;

  const totalXp =
    stats.questionsAnswered * 8 + stats.studyStreak * 100 + stats.mockExamsCompleted * 500;
  const { level, xpToNextLevel } = computeXpLevel(totalXp);

  const missionTasks = workflowOutput?.dailyMission?.tasks ?? [];

  const flashcardSchedule = workflowOutput?.schedule?.flashcardSchedule ?? [];
  const dueFlashcardCount = flashcardSchedule.filter((entry) => !entry.completed).length;
  const todaysFlashcards = flashcards.slice(0, 5).map((fc) => ({
    id: fc.id,
    front: fc.front,
    back: fc.back,
    topic: fc.topic,
    domain: fc.topic,
    dueAt: fc.lastReviewed ?? nowIso(),
    mastered: fc.difficulty === "easy",
  }));

  const todaysQuestions = todaysPlan
    .filter((i) => /practice|drill|questions/i.test(i.title))
    .map((i) => ({
      id: i.id,
      title: i.title,
      topic: i.topic,
      domain: i.topic,
      difficulty: "medium",
      scheduledAt: i.scheduledAt,
      completed: i.completed,
    }));

  const todaysReviews = todaysPlan
    .filter((i) => /review/i.test(i.title))
    .map((i) => ({
      id: i.id,
      title: i.title,
      topic: i.topic,
      domain: i.topic,
      scheduledAt: i.scheduledAt,
      priority: "medium",
      completed: i.completed,
    }));

  const examItems = mockExams.map((exam, index) => ({
    id: exam.id,
    title: exam.title,
    scheduledAt: new Date(Date.now() + (index + 1) * 7 * 86400000).toISOString(),
    duration: exam.duration,
    questionCount: exam.questions,
    difficulty: exam.difficulty,
    status: (exam.attempts > 0 ? "completed" : "scheduled") as "scheduled" | "in_progress" | "completed",
    score: exam.bestScore,
    resumeSessionId: undefined,
  }));

  const inProgressExam = examItems.find((e) => e.status === "in_progress");

  const burnoutScore = workflowOutput?.burnoutAssessment?.score ?? 20;
  const burnoutLevel = workflowOutput?.burnoutAssessment?.riskLevel ?? "low";

  const focusScore = Math.round(
    (stats.readinessScore * 0.4 + accuracy * 0.3 + (stats.studyStreak > 0 ? 20 : 0)) 
  );

  const learningVelocity = progress?.studyVelocity ?? Math.round(stats.overallProgress / 4);

  const weeklyDays = analytics.studyTimeByDay.slice(-7).map((d) => ({
    date: d.day,
    minutes: Math.round(d.hours * 60),
    tasksCompleted: Math.round((d.hours * 60) / 30),
  }));

  const monthlyWeeks = Array.from({ length: 4 }, (_, i) => ({
    week: i + 1,
    minutes: Math.round(stats.totalStudyHours * 60 / 4),
    tasksCompleted: Math.round(stats.questionsAnswered / 4),
  }));

  const calendarDays = studyPlan.slice(0, 14).reduce<
    { date: string; taskCount: number; completedCount: number; studyMinutes: number; hasMockExam: boolean }[]
  >((acc, item) => {
    const date = item.scheduledAt.split("T")[0]!;
    const existing = acc.find((d) => d.date === date);
    if (existing) {
      existing.taskCount++;
      if (item.completed) existing.completedCount++;
      existing.studyMinutes += item.duration;
    } else {
      acc.push({
        date,
        taskCount: 1,
        completedCount: item.completed ? 1 : 0,
        studyMinutes: item.duration,
        hasMockExam: /mock/i.test(item.title),
      });
    }
    return acc;
  }, []);

  const brainRecs = [
    ...(recommendations?.studyToday ?? []),
    ...(recommendations?.toReview ?? []),
    ...(recommendations?.toPractice ?? []),
  ];

  const coachRecs: CoachRecommendation[] = brainRecs.slice(0, 4).map((rec) => ({
    id: rec.id,
    title: rec.title,
    description: rec.description || rec.rationale,
    category: rec.category,
    priority: rec.priority as "critical" | "high" | "medium" | "low",
    actionLabel: rec.actionLabel,
    actionRoute: rec.actionHref || ROUTES.study,
  }));

  if (coachRecs.length === 0 && workflowOutput?.recommendations) {
    for (const rec of workflowOutput.recommendations.recommendations.slice(0, 3)) {
      coachRecs.push({
        id: rec.id,
        title: rec.title,
        description: rec.description,
        category: rec.type,
        priority: rec.priority === "critical" ? "critical" : rec.priority === "high" ? "high" : "medium",
        actionLabel: "View",
        actionRoute: ROUTES.study,
      });
    }
  }

  const currentModule = modules.find(
    (m) => m.completedLessons > 0 && m.completedLessons < m.lessons
  );
  const moduleProgress = currentModule
    ? Math.round((currentModule.completedLessons / Math.max(currentModule.lessons, 1)) * 100)
    : 0;

  return {
    userId: context.userId,
    certificationId: context.certificationId,
    generatedAt: nowIso(),

    hero: {
      userName: profile.name,
      firstName,
      certification: profile.certification,
      examDate: profile.examDate,
      daysUntilExam,
      overallProgress: stats.overallProgress,
      studyStreak: stats.studyStreak,
      longestStreak: stats.longestStreak,
      readinessScore: stats.readinessScore,
      readinessTrend: stats.readinessTrend,
      passProbability: passProb,
    },

    todaysMission: {
      tasks: missionTasks.length > 0
        ? missionTasks.map((t) => ({
            id: t.id,
            title: t.title,
            topic: t.description || t.title,
            duration: t.durationMinutes,
            scheduledAt: t.scheduledAt ?? nowIso(),
            completed: t.status === "completed",
            type: t.type,
          }))
        : todaysPlan.map((item) => ({
            id: item.id,
            title: item.title,
            topic: item.topic,
            duration: item.duration,
            scheduledAt: item.scheduledAt,
            completed: item.completed,
            type: "study",
          })),
      completedCount: missionTasks.length > 0
        ? missionTasks.filter((t) => t.status === "completed").length
        : completedCount,
      totalCount: missionTasks.length > 0 ? missionTasks.length : todaysPlan.length,
      progress: missionTasks.length > 0
        ? Math.round(
            (missionTasks.filter((t) => t.status === "completed").length /
              Math.max(missionTasks.length, 1)) *
              100
          )
        : todaysPlan.length > 0
          ? Math.round((completedCount / todaysPlan.length) * 100)
          : 0,
      lessonCount: lessonCount || 1,
      practiceQuestions,
      totalMinutes,
      xpEarned,
    },

    studyProgress: {
      overallProgress: stats.overallProgress,
      domainsCompleted: domains.filter((d) => {
        const domainTopics = topics.filter((t) => t.domain === d);
        return domainTopics.length > 0 && domainTopics.every((t) => t.mastery >= 70);
      }).length,
      totalDomains: domains.length,
      lessonsCompleted: modules.filter((m) => m.completedLessons >= m.lessons).length,
      totalLessons: modules.length,
      questionsAnswered: stats.questionsAnswered,
      trend: mapTrend(stats.readinessTrend) as typeof TrendDirection[keyof typeof TrendDirection],
    },

    todaysFlashcards: {
      cards: todaysFlashcards,
      dueCount: dueFlashcardCount || todaysFlashcards.filter((c) => !c.mastered).length,
      masteredCount: todaysFlashcards.filter((c) => c.mastered).length,
      totalCount: todaysFlashcards.length,
    },

    todaysQuestions: {
      questions: todaysQuestions,
      completedCount: todaysQuestions.filter((q) => q.completed).length,
      totalCount: todaysQuestions.length || practiceCount,
      accuracy,
    },

    todaysReviews: {
      reviews: todaysReviews,
      completedCount: todaysReviews.filter((r) => r.completed).length,
      totalCount: todaysReviews.length,
    },

    upcomingMockExams: {
      exams: examItems.filter((e) => e.status !== "completed"),
      nextExam: examItems.find((e) => e.status === "scheduled"),
      inProgressExam,
    },

    weakAreas: {
      areas: weakTopics.map((t) => ({
        id: t.id,
        name: t.name,
        domain: t.domain,
        mastery: t.mastery,
        trend: mapTrend(-5) as "up" | "down" | "stable",
      })),
    },

    strongAreas: {
      areas: strongTopics.map((t) => ({
        id: t.id,
        name: t.name,
        domain: t.domain,
        mastery: t.mastery,
        trend: mapTrend(5) as "up" | "down" | "stable",
      })),
    },

    knowledgeMap: {
      domains: domains.map((d) => {
        const domainTopics = topics.filter((t) => t.domain === d);
        const avgMastery = domainTopics.length > 0
          ? Math.round(domainTopics.reduce((s, t) => s + t.mastery, 0) / domainTopics.length)
          : 0;
        return {
          id: d,
          name: d,
          mastery: avgMastery,
          topicCount: domainTopics.length,
          completedTopics: domainTopics.filter((t) => t.mastery >= 70).length,
        };
      }),
      overallMastery: stats.overallProgress,
    },

    aiCoach: {
      recommendations: coachRecs,
      insight: workflowOutput?.motivation?.message ?? recommendations?.summary ?? "Keep up the great work!",
      focusArea: weakTopics[0]?.name,
    },

    studyCalendar: {
      days: calendarDays,
      currentMonth: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      totalScheduledTasks: studyPlan.length,
    },

    recentActivity: {
      activities: activities.map((a) => ({
        id: a.id,
        type: a.type,
        title: a.title,
        description: a.description,
        timestamp: a.timestamp,
        xpEarned: a.score,
      })),
    },

    achievements: {
      achievements: achievements.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        icon: a.icon,
        earnedAt: a.unlockedAt,
        progress: a.progress,
        maxProgress: 100,
        unlocked: a.unlocked,
      })),
      unlockedCount: achievements.filter((a) => a.unlocked).length,
      totalCount: achievements.length,
    },

    xp: {
      value: totalXp,
      label: "Total XP",
      level,
      xpToNextLevel,
    },

    level: {
      value: level,
      label: "Current Level",
      levelName: getLevelName(level),
    },

    studyStreak: {
      value: stats.studyStreak,
      label: "Day Streak",
      unit: "d",
      longestStreak: stats.longestStreak,
    },

    weeklyProgress: {
      days: weeklyDays,
      totalMinutes: weeklyDays.reduce((s, d) => s + d.minutes, 0),
      goalMinutes: stats.weeklyGoalHours * 60,
      progress: Math.round(
        (stats.weeklyCompletedHours / Math.max(stats.weeklyGoalHours, 1)) * 100
      ),
    },

    monthlyProgress: {
      weeks: monthlyWeeks,
      totalMinutes: stats.totalStudyHours * 60,
      goalMinutes: stats.weeklyGoalHours * 60 * 4,
      progress: Math.round((stats.overallProgress / 100) * 80),
    },

    studyTime: {
      value: stats.totalStudyHours,
      label: "Total Study Hours",
      unit: "h",
      weeklyMinutes: stats.weeklyCompletedHours * 60,
      dailyAverage: Math.round((stats.totalStudyHours * 60) / Math.max(stats.studyStreak, 1)),
    },

    accuracy: {
      value: accuracy,
      label: "Accuracy",
      unit: "%",
      totalAttempts: totalAnswered,
      correctCount: Math.round(totalAnswered * (accuracy / 100)),
    },

    predictedExamScore: {
      value: passProb,
      label: "Predicted Score",
      unit: "%",
      confidence: readiness?.confidenceLevel ?? "moderate",
    },

    readinessScore: {
      value: stats.readinessScore,
      label: "Readiness",
      unit: "%",
      targetScore: 80,
      onTrack: stats.readinessScore >= 60,
    },

    burnoutRisk: {
      level: burnoutLevel as "low" | "moderate" | "high" | "critical",
      score: burnoutScore,
      factors: workflowOutput?.burnoutAssessment?.signals?.map((s) => s.description) ?? [
        "Study intensity within normal range",
      ],
    },

    focusScore: {
      value: focusScore,
      label: "Focus Score",
      unit: "%",
    },

    learningVelocity: {
      value: learningVelocity,
      label: "Learning Velocity",
      topicsPerWeek: Math.round(topics.filter((t) => t.mastery >= 70).length / 4),
    },

    recommendedResources: {
      resources: modules.slice(0, 4).map((m) => ({
        id: m.id,
        title: m.title,
        type: "module",
        description: m.domain,
        topic: m.domain,
        duration: parseInt(m.duration, 10) || 30,
      })),
    },

    recommendedVideos: {
      videos: studyPlan
        .filter((i) => /watch|video/i.test(i.title))
        .slice(0, 3)
        .map((i) => ({
          id: i.id,
          title: i.title,
          type: "video",
          description: i.topic,
          topic: i.topic,
          duration: i.duration,
        })),
    },

    recommendedCommunity: {
      posts: [
        {
          id: "post-1",
          title: "Tips for mastering financial analysis",
          author: "StudyGroup42",
          excerpt: "Here's what worked for me during CFM prep...",
          likes: 24,
          replies: 8,
          postedAt: nowIso(),
        },
        {
          id: "post-2",
          title: "Mock exam strategy discussion",
          author: "CertReady",
          excerpt: "Best approach for timed practice sessions...",
          likes: 18,
          replies: 12,
          postedAt: nowIso(),
        },
      ],
    },

    latestUploads: {
      uploads: [],
    },

    officialUpdates: {
      updates: [
        {
          id: "update-1",
          title: "CFM 2026 Exam Blueprint Update",
          summary: "Minor adjustments to Domain 3 weighting.",
          publishedAt: nowIso(),
          category: "certification",
        },
      ],
    },

    notifications: {
      notifications: (workflowOutput?.alerts ?? []).slice(0, 5).map((alert, i) => ({
        id: alert.id ?? `notif-${i}`,
        title: alert.title,
        message: alert.message,
        type: alert.type,
        read: false,
        createdAt: alert.createdAt ?? nowIso(),
      })),
      unreadCount: (workflowOutput?.alerts ?? []).length,
    },

    quickActions: {
      actions: [
        { id: "continue", label: "Continue Learning", description: "Resume your current module", route: ROUTES.study, icon: "book", priority: 1 },
        { id: "practice", label: "Quick Practice", description: "Answer practice questions", route: ROUTES.practice, icon: "pen", priority: 2 },
        { id: "mock", label: "Mock Exam", description: "Take a timed mock exam", route: ROUTES.mockExams, icon: "clipboard", priority: 3 },
        { id: "tutor", label: "AI Tutor", description: "Get personalized help", route: ROUTES.aiTutor, icon: "bot", priority: 4 },
        { id: "flashcards", label: "Flashcards", description: "Review flashcard decks", route: ROUTES.flashcards, icon: "cards", priority: 5 },
        { id: "analytics", label: "Analytics", description: "View detailed analytics", route: ROUTES.analytics, icon: "chart", priority: 6 },
      ],
    },

    continueLearning: {
      moduleId: currentModule?.id,
      moduleTitle: currentModule?.title,
      progress: moduleProgress,
      route: ROUTES.study,
    },

    resumeMockExam: {
      exam: inProgressExam,
      hasActive: Boolean(inProgressExam),
    },

    reviewWeakAreas: {
      topArea: weakTopics[0]
        ? {
            id: weakTopics[0].id,
            name: weakTopics[0].name,
            domain: weakTopics[0].domain,
            mastery: weakTopics[0].mastery,
            trend: "down" as const,
          }
        : undefined,
      totalWeakAreas: weakTopics.length,
      route: ROUTES.practice,
    },

    aiTutor: {
      sessionAvailable: true,
      nextTopic: weakTopics[0]?.name,
      route: ROUTES.aiTutor,
    },

    uploadResource: {
      recentUploadCount: 0,
      route: ROUTES.study,
    },
  };
}

export function createDashboardOrchestrator(): IDashboardOrchestrator {
  return {
    async buildSnapshot(context) {
      try {
        const platform = await fetchPlatformData(context);
        const snapshot = buildSnapshotFromPlatform(context, platform);

        const uploads = await fetchUploadList(context.userId);
        snapshot.latestUploads = {
          uploads: uploads.map((upload) => ({
            id: upload.metadata.id,
            filename: upload.metadata.originalFilename,
            status: upload.metadata.status,
            uploadedAt: upload.metadata.uploadedAt,
            type: upload.metadata.format,
            sizeBytes: upload.metadata.sizeBytes,
          })),
        };
        snapshot.uploadResource.recentUploadCount = uploads.length;

        return dashboardSuccess(snapshot);
      } catch (err) {
        return dashboardFailure(
          createDashboardError(
            DashboardErrorCode.ORCHESTRATION_FAILED,
            "Failed to build dashboard snapshot",
            { cause: String(err) }
          )
        );
      }
    },

    async refreshSnapshot(context, previous) {
      return this.buildSnapshot(context);
    },
  };
}

export const dashboardOrchestrator = createDashboardOrchestrator();
