/** User profile and session-related types shared across web and future mobile clients. */

export type UserProfile = {
  name: string;
  email: string;
  certification: string;
  examDate: string;
  avatarInitials: string;
  memberSince: string;
};

export type DashboardStats = {
  readinessScore: number;
  readinessTrend: number;
  studyStreak: number;
  longestStreak: number;
  totalStudyHours: number;
  questionsAnswered: number;
  mockExamsCompleted: number;
  overallProgress: number;
  weeklyGoalHours: number;
  weeklyCompletedHours: number;
};
