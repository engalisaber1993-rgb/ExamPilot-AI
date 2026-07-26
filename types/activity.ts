/** Learning activity feed types. */

export type ActivityType =
  | "practice"
  | "mock_exam"
  | "flashcard"
  | "study"
  | "review";

export type Activity = {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  score?: number;
  timestamp: string;
};
