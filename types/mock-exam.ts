/** Mock exam and simulation types. */

export type MockExamDifficulty = "standard" | "challenging" | "adaptive";

export type MockExam = {
  id: string;
  title: string;
  questions: number;
  duration: number;
  difficulty: MockExamDifficulty;
  bestScore?: number;
  attempts: number;
};
