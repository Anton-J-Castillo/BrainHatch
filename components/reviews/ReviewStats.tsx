"use client";

import { Star } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface ReviewStatsProps {
  stats: {
    total: number;
    average: string;
    breakdown: {
      1: number;
      2: number;
      3: number;
      4: number;
      5: number;
    };
  } | null;
}

export function ReviewStats({ stats }: ReviewStatsProps) {
  if (!stats) return null;

  return (
    <div className="grid md:grid-cols-3 gap-8 p-8 rounded-3xl bg-muted/30 border border-primary/10 shadow-inner">
      <div className="flex flex-col items-center justify-center text-center space-y-2">
        <h3 className="text-6xl font-black text-primary">{stats.average}</h3>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={
                star <= Math.round(Number(stats.average))
                  ? "w-5 h-5 fill-yellow-400 text-yellow-400"
                  : "w-5 h-5 text-muted-foreground"
              }
            />
          ))}
        </div>
        <p className="text-muted-foreground font-medium">
          Based on {stats.total} reviews
        </p>
      </div>

      <div className="md:col-span-2 space-y-4">
        {[5, 4, 3, 2, 1].map((rating) => {
          const count = stats.breakdown[rating as keyof typeof stats.breakdown];
          const percentage = Math.round((count / stats.total) * 100);

          return (
            <div key={rating} className="flex items-center gap-4 group">
              <span className="text-sm font-bold w-12 text-muted-foreground group-hover:text-primary transition-colors">
                {rating} Star
              </span>
              <Progress
                value={percentage}
                className="h-3 rounded-full bg-muted/50 overflow-hidden border border-primary/5"
                indicatorClassName="bg-yellow-400"
              />
              <span className="text-sm font-bold w-14 text-muted-foreground">
                {percentage}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
