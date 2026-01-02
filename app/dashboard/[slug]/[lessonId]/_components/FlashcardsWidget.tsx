import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Layout,
  Trash2,
  BookOpen,
  Save,
  Globe,
  User,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  savePersonalFlashcards,
  togglePublishFlashcards,
} from "../flashcard-actions";
import { toast } from "sonner";

import { Prisma } from "@/lib/generated/prisma";

interface Flashcard {
  question: string;
  answer: string;
}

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
  favorites?: { userId: string }[];
}

interface FlashcardsWidgetProps {
  flashcardSets: FlashcardSet[];
  lessonId: string;
}

export function FlashcardsWidget({
  flashcardSets,
  lessonId,
}: FlashcardsWidgetProps) {
  const [isPending, startTransition] = useTransition();

  // Initialize with official set or personal set
  const officialSet = flashcardSets.find((s) => s.userId === null);
  const personalSet = flashcardSets.find(
    (s) => s.userId !== null && s.id !== "community" && s.isPublished === false
  ); // Simple check for current user set (published: false usually means it's the personal one, or we check userId)
  // Actually, get-lesson-content already filters this.

  // Filter top 3 most favorited published sets (excluding user's own)
  const topCommunitySets = flashcardSets
    .filter(
      (s) =>
        s.isPublished && s.userId !== null && s.userId !== personalSet?.userId
    )
    .sort((a, b) => (b._count?.favorites || 0) - (a._count?.favorites || 0))
    .slice(0, 3);

  const displayedSets = [
    ...(officialSet ? [officialSet] : []),
    ...(personalSet ? [personalSet] : []),
    ...topCommunitySets,
  ];

  const [selectedSetId, setSelectedSetId] = useState<string>(
    personalSet?.id || officialSet?.id || ""
  );

  const currentSet = flashcardSets.find((s) => s.id === selectedSetId);

  const [localCards, setLocalCards] = useState<Flashcard[]>(
    (currentSet?.cards as unknown as Flashcard[]) || []
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  // Handle set selection
  const handleSelectSet = (id: string) => {
    setSelectedSetId(id);
    const set = flashcardSets.find((s) => s.id === id);
    if (set) {
      setLocalCards((set.cards as unknown as Flashcard[]) || []);
      setCurrentIndex(0);
      setIsFlipped(false);
      setIsAdding(false);
    }
  };

  const handleSaveToPersonal = () => {
    startTransition(async () => {
      const { status, message } = await savePersonalFlashcards(
        lessonId,
        localCards
      );
      if (status === "success") {
        toast.success(message);
      } else {
        toast.error(message);
      }
    });
  };

  const handleTogglePublish = () => {
    if (!currentSet) return;
    startTransition(async () => {
      const { status, message } = await togglePublishFlashcards(
        lessonId,
        !currentSet.isPublished
      );
      if (status === "success") {
        toast.success(message);
      } else {
        toast.error(message);
      }
    });
  };

  const handleAddCard = () => {
    if (newQuestion.trim() && newAnswer.trim()) {
      const newCard: Flashcard = {
        question: newQuestion,
        answer: newAnswer,
      };
      setLocalCards([...localCards, newCard]);
      setNewQuestion("");
      setNewAnswer("");
      setIsAdding(false);
      setCurrentIndex(localCards.length);
      setIsFlipped(false);
    }
  };

  const handleDeleteCard = (idx: number) => {
    const updatedCards = localCards.filter((_, i) => i !== idx);
    setLocalCards(updatedCards);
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
      setCurrentIndex((prev) => (prev + 1) % localCards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(
        (prev) => (prev - 1 + localCards.length) % localCards.length
      );
    }, 150);
  };

  const currentCard = localCards[currentIndex];

  const canEdit = currentSet?.userId !== null; // Allow editing if it's not official

  return (
    <div className="p-4 rounded-xl bg-background border shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          Flashcards
        </h3>
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 gap-2 text-xs">
                {currentSet?.userId === null ? (
                  <ShieldCheck className="size-3 text-primary" />
                ) : currentSet?.isPublished ? (
                  <Globe className="size-3 text-green-500" />
                ) : (
                  <User className="size-3" />
                )}
                <span className="max-w-[80px] truncate">
                  {currentSet?.userId === null ? "Official" : "My Cards"}
                </span>
                <ChevronDown className="size-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <div className="px-2 py-1.5 text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                Flashcard Sets
              </div>
              {displayedSets.map((set) => (
                <DropdownMenuItem
                  key={set.id}
                  onClick={() => handleSelectSet(set.id)}
                  className="flex items-center gap-2 text-xs"
                >
                  {set.userId === null ? (
                    <ShieldCheck className="size-3 text-primary" />
                  ) : set.isPublished ? (
                    <Globe className="size-3 text-green-500" />
                  ) : (
                    <User className="size-3" />
                  )}
                  <div className="flex-1 truncate flex flex-col">
                    <span>
                      {set.userId === null
                        ? "Lesson Master Cards"
                        : set.userId === personalSet?.userId && !set.isPublished
                        ? "My Personal Set"
                        : set.title ||
                          (set.user
                            ? `${set.user.name}'s Set`
                            : "Community Set")}
                    </span>
                    {set.isPublished && (
                      <span className="text-[9px] text-muted-foreground">
                        {set._count?.favorites || 0} favorites
                      </span>
                    )}
                  </div>
                  {selectedSetId === set.id && (
                    <div className="size-1.5 rounded-full bg-primary" />
                  )}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-xs font-medium text-primary cursor-pointer"
                asChild
              >
                <Link href={`./${lessonId}/flashcards/discover`}>
                  <Globe className="size-3 mr-2" />
                  Explore more flashcards
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-xs font-medium text-primary"
                onClick={() => {
                  setSelectedSetId("");
                  setLocalCards([]);
                  setIsAdding(true);
                }}
              >
                <Plus className="size-3 mr-2" />
                New Set from Scratch
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {canEdit && (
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
          )}
        </div>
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
            Save to current session
          </Button>
        </div>
      ) : localCards.length > 0 ? (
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

              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 backface-hidden transform-[rotateY(180deg)] bg-primary/5 rounded-xl">
                <span className="text-[10px] font-bold uppercase text-primary mb-2">
                  Answer
                </span>
                <p className="text-center text-sm line-clamp-5 whitespace-pre-wrap">
                  {currentCard.answer}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {canEdit && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-destructive/60 hover:text-destructive"
                    onClick={() => handleDeleteCard(currentIndex)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "size-8 text-primary/60 hover:text-primary",
                      isPending && "animate-pulse"
                    )}
                    onClick={handleSaveToPersonal}
                    disabled={isPending}
                  >
                    <Save className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "size-8 text-muted-foreground hover:text-green-500",
                      currentSet?.isPublished && "text-green-500"
                    )}
                    onClick={handleTogglePublish}
                    disabled={isPending}
                  >
                    <Globe className="size-4" />
                  </Button>
                </>
              )}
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
                {currentIndex + 1} / {localCards.length}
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
          <p className="text-sm text-muted-foreground">Set is empty</p>
          {canEdit && (
            <Button variant="link" size="sm" onClick={() => setIsAdding(true)}>
              Add your first card
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
