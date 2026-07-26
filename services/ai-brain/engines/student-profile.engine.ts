/**
 * Student Profile Engine — manages learner profile and study capacity.
 */

import type {
  StudentProfile,
  StudentProfileUpdate,
  StudyCapacity,
} from "@/types/ai-brain";

const DEFAULT_SESSION_MINUTES = 30;

export const studentProfileEngine = {
  createProfile(profile: StudentProfile): StudentProfile {
    return { ...profile };
  },

  updateProfile(
    profile: StudentProfile,
    updates: StudentProfileUpdate
  ): StudentProfile {
    return { ...profile, ...updates };
  },

  calculateStudyCapacity(profile: StudentProfile): StudyCapacity {
    const dailyMinutes = profile.dailyAvailableMinutes;
    const weeklyMinutes = dailyMinutes * 6;
    const sessionsPerDay = Math.max(1, Math.floor(dailyMinutes / DEFAULT_SESSION_MINUTES));
    const recommendedSessionLength = Math.min(
      DEFAULT_SESSION_MINUTES,
      Math.floor(dailyMinutes / sessionsPerDay)
    );

    return {
      dailyMinutes,
      weeklyMinutes,
      sessionsPerDay,
      recommendedSessionLength,
      effectiveWeeklyHours: Math.round((weeklyMinutes / 60) * 10) / 10,
    };
  },

  isExamApproaching(profile: StudentProfile, daysThreshold = 30): boolean {
    const exam = new Date(profile.targetExamDate);
    const now = new Date();
    const daysLeft = Math.ceil(
      (exam.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysLeft <= daysThreshold && daysLeft > 0;
  },

  getDaysUntilExam(profile: StudentProfile): number {
    const exam = new Date(profile.targetExamDate);
    const now = new Date();
    return Math.max(
      0,
      Math.ceil((exam.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    );
  },
} as const;
