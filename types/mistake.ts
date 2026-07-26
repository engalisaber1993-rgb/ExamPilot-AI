/** Mistake bank / spaced review types. */

export type Mistake = {
  id: string;
  question: string;
  yourAnswer: string;
  correctAnswer: string;
  topic: string;
  explanation: string;
  date: string;
};
