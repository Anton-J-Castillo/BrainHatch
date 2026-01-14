"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  IconTrophy,
  IconClock,
  IconBook,
  IconSchool,
} from "@tabler/icons-react";
import { getLevelProgress } from "@/lib/gamification";
import { cn } from "@/lib/utils";

interface StatsTabProps {
  xp: number;
  level: number;
  timeSpent: number; // in seconds
  enrolledCoursesCount: number;
  completedLessonsCount: number;
  theme?: Record<string, unknown> | null;
}

export function StatsTab({
  xp,
  level,
  timeSpent,
  enrolledCoursesCount,
  completedLessonsCount,
  theme,
}: StatsTabProps) {
  const progress = getLevelProgress(xp);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const statCards = [
    {
      label: "Enrolled Courses",
      value: enrolledCoursesCount,
      icon: IconSchool,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      label: "Lessons Completed",
      value: completedLessonsCount,
      icon: IconBook,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      label: "Time Spent",
      value: formatTime(timeSpent),
      icon: IconClock,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
    {
      label: "Current Level",
      value: `Level ${level}`,
      icon: IconTrophy,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Level Progress Section */}
      <Card
        className="overflow-hidden border-none shadow-2xl bg-linear-to-br from-primary/5 via-background to-primary/10"
        style={
          theme
            ? {
                backgroundColor: "var(--profile-card)",
                borderColor: "var(--profile-border)",
                color: "var(--profile-text)",
              }
            : undefined
        }
      >
        <CardContent className="p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <div className="relative shrink-0">
              <div className="size-32 md:size-40 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/20 shadow-inner">
                <span className="text-5xl md:text-6xl font-black text-primary drop-shadow-sm">
                  {level}
                </span>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-yellow-500 text-white p-2 rounded-xl shadow-lg">
                <IconTrophy size={24} />
              </div>
            </div>

            <div className="flex-1 w-full space-y-6">
              <div className="space-y-2 text-center md:text-left">
                <h3 className="text-2xl md:text-3xl font-bold">
                  Level Progress
                </h3>
                <p className="text-muted-foreground font-medium">
                  {progress.currentXP} / {progress.targetXP} XP to reach Level{" "}
                  {level + 1}
                </p>
              </div>

              <div className="space-y-3">
                <Progress
                  value={progress.percentage}
                  className="h-4 md:h-6 rounded-full bg-primary/10"
                  indicatorClassName="bg-gradient-to-r from-primary via-primary/80 to-primary/60 transition-all duration-1000 ease-out"
                />
                <div className="flex justify-between text-sm font-bold uppercase tracking-widest text-muted-foreground">
                  <span>Level {level}</span>
                  <span>{progress.percentage}%</span>
                  <span>Level {level + 1}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card
            key={index}
            className="hover:scale-105 transition-all duration-300 border-none shadow-lg group overflow-hidden"
            style={
              theme
                ? {
                    backgroundColor: "var(--profile-card)",
                    borderColor: "var(--profile-border)",
                    color: "var(--profile-text)",
                  }
                : undefined
            }
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    "p-3 rounded-2xl shrink-0 group-hover:rotate-12 transition-transform",
                    stat.bgColor
                  )}
                >
                  <stat.icon className={cn("size-6", stat.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-muted-foreground truncate uppercase tracking-wider">
                    {stat.label}
                  </p>
                  <p className="text-xl font-bold truncate">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
