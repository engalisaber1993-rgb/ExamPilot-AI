/** Spaced-repetition flashcard types. */

export type FlashcardDifficulty = "easy" | "medium" | "hard";

export type Flashcard = {
  id: string;
  front: string;
  back: string;
  topic: string;
  difficulty: FlashcardDifficulty;
  lastReviewed?: string;
};
