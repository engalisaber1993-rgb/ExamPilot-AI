/** Analytics and reporting types. */

export type WeeklyScore = {
  week: string;
  score: number;
};

export type DomainMastery = {
  domain: string;
  mastery: number;
};

export type StudyTimeByDay = {
  day: string;
  hours: number;
};

export type AnalyticsData = {
  weeklyScores: WeeklyScore[];
  domainMastery: DomainMastery[];
  studyTimeByDay: StudyTimeByDay[];
};
