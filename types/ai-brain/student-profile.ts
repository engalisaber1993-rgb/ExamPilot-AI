import type { CertificationId } from "../certification";
import type { EducationLevel, LearningStyle, ProficiencyLevel } from "./common";

/** Extended learner profile consumed by all AI Brain engines. */
export type StudentProfile = {
  id: string;
  name: string;
  email: string;
  preferredLanguage: string;
  learningStyle: LearningStyle;
  educationLevel: EducationLevel;
  targetCertificationId: CertificationId;
  targetCertificationName: string;
  targetExamDate: string;
  /** Minutes available for study on a typical day */
  dailyAvailableMinutes: number;
  currentLevel: ProficiencyLevel;
  timezone: string;
  memberSince: string;
  weeklyGoalHours: number;
  avatarInitials?: string;
};

export type StudentProfileUpdate = Partial<
  Pick<
    StudentProfile,
    | "preferredLanguage"
    | "learningStyle"
    | "targetExamDate"
    | "dailyAvailableMinutes"
    | "currentLevel"
    | "weeklyGoalHours"
  >
>;

export type StudyCapacity = {
  dailyMinutes: number;
  weeklyMinutes: number;
  sessionsPerDay: number;
  recommendedSessionLength: number;
  effectiveWeeklyHours: number;
};
