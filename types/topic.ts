/** Topic and domain mastery types — certification-agnostic shape for multi-cert support. */

export type Topic = {
  id: string;
  name: string;
  domain: string;
  mastery: number;
  questionsAnswered: number;
  totalQuestions: number;
};

export type StudyModule = {
  id: string;
  title: string;
  domain: string;
  lessons: number;
  completedLessons: number;
  duration: string;
};
