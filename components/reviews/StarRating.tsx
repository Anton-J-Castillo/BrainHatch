"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  readOnly?: boolean;
}

export function StarRating({
  rating,
  onRatingChange,
  readOnly = false,
}: StarRatingProps) {
  const [hoveredRating, setHoveredRating] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          className={cn(
            "transition-all duration-200",
            !readOnly && "hover:scale-125 cursor-pointer active:scale-90",
            readOnly && "cursor-default"
          )}
          onMouseEnter={() => !readOnly && setHoveredRating(star)}
          onMouseLeave={() => !readOnly && setHoveredRating(0)}
          onClick={() => !readOnly && onRatingChange(star)}
        >
          <Star
            className={cn(
              "w-8 h-8",
              (hoveredRating || rating) >= star
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground fill-transparent"
            )}
          />
        </button>
      ))}
    </div>
  );
}
