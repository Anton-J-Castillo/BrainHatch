"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Heart, BookOpen, User, Calendar, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { toggleFavoriteFlashcardSet } from "../../../flashcard-actions";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Prisma } from "@/lib/generated/prisma";

interface Flashcard {
  question: string;
  answer: string;
}

interface DiscoverSet {
  id: string;
  title: string | null;
  userId: string;
  cards: Prisma.JsonValue;
  createdAt: string;
  user: {
    name: string;
    image: string | null;
  };
  _count: {
    favorites: number;
  };
  favorites: { userId: string }[];
}

interface DiscoverGalleryProps {
  sets: DiscoverSet[];
  lessonId: string;
  userId: string;
}

export function DiscoverGallery({
  sets,
  lessonId,
  userId,
}: DiscoverGalleryProps) {
  const [isPending, startTransition] = useTransition();
  const [localSets, setLocalSets] = useState(sets);

  const handleToggleFavorite = (setId: string) => {
    startTransition(async () => {
      const { status, message } = await toggleFavoriteFlashcardSet(
        setId,
        lessonId
      );
      if (status === "success") {
        toast.success(message);
        setLocalSets((prev) =>
          prev.map((s) => {
            if (s.id === setId) {
              const isFav = s.favorites.length > 0;
              return {
                ...s,
                _count: {
                  favorites: isFav
                    ? s._count.favorites - 1
                    : s._count.favorites + 1,
                },
                favorites: isFav ? [] : [{ userId }],
              };
            }
            return s;
          })
        );
      } else {
        toast.error(message);
      }
    });
  };

  if (sets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-muted/5 rounded-3xl border-2 border-dashed">
        <div className="size-16 rounded-full bg-muted flex items-center justify-center">
          <BookOpen className="size-8 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">No community cards yet</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">
            Be the first to publish your flashcards for this lesson and help
            others learn!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {localSets.map((set) => {
        const isFavorited = set.favorites?.length > 0;
        const cardArray = (set.cards as unknown as Flashcard[]) || [];

        return (
          <Card
            key={set.id}
            className="group overflow-hidden border-2 hover:border-primary/20 transition-all duration-300 shadow-md hover:shadow-xl flex flex-col"
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <CardTitle className="leading-tight group-hover:text-primary transition-colors truncate">
                    {set.title || `${set.user.name}'s Collection`}
                  </CardTitle>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <User className="size-3" />
                    <span>{set.user.name}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "size-10 rounded-full shrink-0",
                    isFavorited
                      ? "text-red-500 bg-red-50 hover:bg-red-100"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                  onClick={() => handleToggleFavorite(set.id)}
                  disabled={isPending}
                >
                  <Heart
                    className={cn("size-5", isFavorited && "fill-current")}
                  />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="h-24 bg-muted/30 rounded-lg p-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-5">
                  <BookOpen className="size-16" />
                </div>
                <p className="text-xs text-muted-foreground mb-2 line-clamp-1 italic">
                  Preview:
                </p>
                <p className="text-sm font-medium line-clamp-2">
                  Q: {cardArray[0]?.question || "Empty set"}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs pt-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary/5 text-primary font-medium">
                    <BookOpen className="size-3" />
                    <span>{cardArray.length} cards</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Heart className="size-3" />
                    <span>{set._count.favorites}</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2 border-t bg-muted/5 group-hover:bg-primary/5 transition-colors">
              <div className="w-full flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <Calendar className="size-3" />
                  <span>
                    {formatDistanceToNow(new Date(set.createdAt))} ago
                  </span>
                </div>
                <Button
                  variant="link"
                  size="sm"
                  className="h-8 p-0 text-primary font-semibold text-xs gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  View in widget
                  <ExternalLink className="size-3" />
                </Button>
              </div>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
