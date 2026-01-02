"use client";

import { PomodoroWidget } from "./PomodoroWidget";
import { FlashcardsWidget } from "./FlashcardsWidget";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";

import { Prisma } from "@/lib/generated/prisma";

interface FlashcardSet {
  id: string;
  userId: string | null;
  title: string | null;
  cards: Prisma.JsonValue;
  isPublished: boolean;
  user: {
    name: string;
    image: string | null;
  } | null;
  _count?: {
    favorites: number;
  };
}

interface StudyToolsSidebarProps {
  onClose: () => void;
  flashcardSets: FlashcardSet[];
  lessonId: string;
}

export function StudyToolsSidebar({
  onClose,
  flashcardSets,
  lessonId,
}: StudyToolsSidebarProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden bg-muted/5">
      <div className="p-4 border-b flex items-center justify-between bg-background shrink-0">
        <h2 className="font-bold flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          Study Tools
        </h2>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 lg:hidden"
          onClick={onClose}
        >
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-6">
        <PomodoroWidget />
        <FlashcardsWidget flashcardSets={flashcardSets} lessonId={lessonId} />

        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
          <p className="text-xs text-primary font-medium mb-1 italic">
            Tip of the day
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Try the 25/5 Pomodoro technique to maintain focus and prevent
            burnout. Your brain works best in focused bursts!
          </p>
        </div>
      </div>
    </div>
  );
}
