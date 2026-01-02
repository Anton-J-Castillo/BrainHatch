"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Layout,
  Trash2,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export function FlashcardsWidget() {
  const [cards, setCards] = useState<Flashcard[]>([
    {
      id: "1",
      question: "What is React?",
      answer: "A JavaScript library for building user interfaces.",
    },
  ]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  const handleAddCard = () => {
    if (newQuestion.trim() && newAnswer.trim()) {
      const newCard: Flashcard = {
        id: Math.random().toString(36).substring(7),
        question: newQuestion,
        answer: newAnswer,
      };
      setCards([...cards, newCard]);
      setNewQuestion("");
      setNewAnswer("");
      setIsAdding(false);
      setCurrentIndex(cards.length);
      setIsFlipped(false);
    }
  };

  const handleDeleteCard = (id: string) => {
    const updatedCards = cards.filter((card) => card.id !== id);
    setCards(updatedCards);
    if (currentIndex >= updatedCards.length && updatedCards.length > 0) {
      setCurrentIndex(updatedCards.length - 1);
    } else if (updatedCards.length === 0) {
      setCurrentIndex(0);
    }
    setIsFlipped(false);
  };

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  const currentCard = cards[currentIndex];

  return (
    <div className="p-4 rounded-xl bg-background border shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          Flashcards
        </h3>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => setIsAdding(!isAdding)}
        >
          <Plus
            className={cn(
              "size-4 transition-transform",
              isAdding && "rotate-45"
            )}
          />
        </Button>
      </div>

      {isAdding ? (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-muted-foreground ml-1">
              Question
            </span>
            <Input
              placeholder="Front of card..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-muted-foreground ml-1">
              Answer
            </span>
            <Textarea
              placeholder="Back of card..."
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              className="min-h-[80px] text-sm resize-none"
            />
          </div>
          <Button className="w-full h-9" onClick={handleAddCard}>
            Save Card
          </Button>
        </div>
      ) : cards.length > 0 ? (
        <div className="space-y-4">
          <div
            className="group relative h-48 w-full perspective-[1000px] cursor-pointer"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <div
              className={cn(
                "relative h-full w-full rounded-xl transition-all duration-500 transform-3d border shadow-sm bg-muted/20",
                isFlipped && "transform-[rotateY(180deg)]"
              )}
            >
              {/* Front */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 backface-hidden">
                <span className="text-[10px] font-bold uppercase text-primary/60 mb-2">
                  Question
                </span>
                <p className="text-center font-medium line-clamp-4">
                  {currentCard.question}
                </p>
                <div className="absolute bottom-3 right-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                  <RotateCw className="size-3" />
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 backface-hidden transform-[rotateY(180deg)] bg-primary/5 rounded-xl">
                <span className="text-[10px] font-bold uppercase text-primary mb-2">
                  Answer
                </span>
                <p className="text-center text-sm line-clamp-5">
                  {currentCard.answer}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-destructive/60 hover:text-destructive"
                onClick={() => handleDeleteCard(currentCard.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={prevCard}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {currentIndex + 1} / {cards.length}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={nextCard}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-center bg-muted/10 rounded-xl border border-dashed">
          <Layout className="size-8 text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">No flashcards yet</p>
          <Button variant="link" size="sm" onClick={() => setIsAdding(true)}>
            Add your first card
          </Button>
        </div>
      )}
    </div>
  );
}
