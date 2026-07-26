"use client";

import { useState } from "react";
import { Layers, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cfmService } from "@/services/certifications/cfm";

export default function FlashcardsPage() {
  const flashcards = cfmService.getFlashcards();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = flashcards[currentIndex];

  const next = () => {
    setFlipped(false);
    setCurrentIndex((i) => (i + 1) % flashcards.length);
  };

  const prev = () => {
    setFlipped(false);
    setCurrentIndex((i) => (i - 1 + flashcards.length) % flashcards.length);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title="Flashcards"
        description="Spaced repetition flashcards for CFM key concepts."
      />

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Card {currentIndex + 1} of {flashcards.length}
        </span>
        <Badge variant="outline">{card.topic}</Badge>
      </div>

      <GlassCard
        className="flex min-h-[280px] cursor-pointer items-center justify-center p-8 text-center transition-transform"
        onClick={() => setFlipped(!flipped)}
      >
        <div>
          <Layers className="mx-auto mb-4 h-8 w-8 text-primary opacity-50" />
          <p className="text-lg font-medium">
            {flipped ? card.back : card.front}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Click to {flipped ? "show question" : "reveal answer"}
          </p>
        </div>
      </GlassCard>

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={prev}>
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <div className="flex gap-2">
          <Button variant="glass" onClick={() => setFlipped(false)}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Badge
            variant={
              card.difficulty === "easy"
                ? "success"
                : card.difficulty === "medium"
                  ? "warning"
                  : "danger"
            }
          >
            {card.difficulty}
          </Badge>
        </div>
        <Button variant="outline" onClick={next}>
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
