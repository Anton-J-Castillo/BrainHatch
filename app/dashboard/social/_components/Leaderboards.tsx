"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getLeaderboardData } from "../actions";
import {
  IconTrophy,
  IconBook,
  IconClock,
  IconMessage,
  IconUserCheck,
  IconChevronRight,
  IconCrown,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface LeaderboardEntry {
  id: string;
  name: string;
  image: string | null;
  level: number;
  score: number;
}

type Category = "lessons" | "hours" | "social" | "tutors" | "level";
type TimeRange = "weekly" | "monthly" | "all";

export function Leaderboards() {
  const [category, setCategory] = useState<Category>("lessons");
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const result = await getLeaderboardData(category, timeRange);
      setData(result);
      setLoading(false);
    }
    fetchData();
  }, [category, timeRange]);

  const categories = [
    {
      id: "level",
      label: "Level",
      icon: IconCrown,
      description: "Highest level achievers",
    },
    {
      id: "lessons",
      label: "Lessons",
      icon: IconBook,
      description: "Most lessons completed",
    },
    {
      id: "hours",
      label: "Time Spent",
      icon: IconClock,
      description: "Total time spent learning",
    },
    {
      id: "social",
      label: "Social",
      icon: IconMessage,
      description: "Comments and community engagement",
    },
    {
      id: "tutors",
      label: "Tutors",
      icon: IconUserCheck,
      description: "Most requested tutors",
    },
  ];

  const timeRanges = [
    { id: "weekly", label: "Weekly" },
    { id: "monthly", label: "Monthly" },
    { id: "all", label: "All Time" },
  ];

  function formatSeconds(seconds: number) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <IconTrophy className="size-6 text-yellow-500" />
            Platform Leaderboards
          </h2>
          <p className="text-muted-foreground">
            See how you stack up against the BrainHatch community.
          </p>
        </div>

        <div className="flex bg-muted p-1 rounded-xl">
          {timeRanges.map((range) => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id as TimeRange)}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-lg transition-all",
                timeRange === range.id
                  ? "bg-background shadow-sm text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Category Selection */}
        <div className="lg:col-span-1 space-y-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id as Category)}
              className={cn(
                "w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left group",
                category === cat.id
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-transparent hover:border-muted-foreground/20 hover:bg-muted/50"
              )}
            >
              <div
                className={cn(
                  "p-2 rounded-xl transition-colors",
                  category === cat.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted group-hover:bg-muted-foreground/10"
                )}
              >
                <cat.icon className="size-5" />
              </div>
              <div>
                <div className="font-bold text-sm">{cat.label}</div>
                <div className="text-[10px] text-muted-foreground opacity-70 italic">
                  {cat.description}
                </div>
              </div>
              <IconChevronRight
                className={cn(
                  "size-4 ml-auto transition-transform",
                  category === cat.id
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                )}
              />
            </button>
          ))}
        </div>

        {/* Leaderboard List */}
        <Card className="lg:col-span-3 rounded-3xl border-2 shadow-xl overflow-hidden bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl flex items-center gap-2">
              {categories.find((c) => c.id === category)?.label} Top 10
              <Badge variant="secondary" className="capitalize">
                {timeRange}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 rounded-2xl border border-transparent bg-muted/20"
                  >
                    <Skeleton className="size-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="h-6 w-12" />
                  </div>
                ))}
              </div>
            ) : data.length === 0 ? (
              <div className="text-center py-20">
                <IconTrophy className="size-12 mx-auto mb-4 text-muted-foreground opacity-20" />
                <h3 className="text-lg font-medium">No data yet</h3>
                <p className="text-muted-foreground mt-1">
                  Be the first to climb this leaderboard!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.map((entry, index) => (
                  <div
                    key={entry.id}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-2xl border transition-all hover:shadow-md",
                      index === 0
                        ? "bg-yellow-500/5 border-yellow-500/20"
                        : index === 1
                        ? "bg-slate-400/5 border-slate-400/20"
                        : index === 2
                        ? "bg-amber-600/5 border-amber-600/20"
                        : "bg-muted/10 border-transparent hover:border-primary/10"
                    )}
                  >
                    <div className="w-8 flex justify-center text-lg font-black italic text-muted-foreground/50">
                      {index === 0 ? (
                        <IconCrown className="size-6 text-yellow-500" />
                      ) : (
                        index + 1
                      )}
                    </div>

                    <Link
                      href={`/dashboard/user/${entry.id}`}
                      className="group flex items-center gap-4 flex-1"
                    >
                      <Avatar className="size-12 border-2 border-primary/10 group-hover:border-primary transition-all shadow-sm">
                        <AvatarImage src={entry.image || ""} />
                        <AvatarFallback className="font-bold">
                          {entry.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-bold group-hover:text-primary transition-colors flex items-center gap-2">
                          {entry.name}
                          <Badge
                            variant="outline"
                            className="text-[10px] py-0 h-5 font-black uppercase italic border-primary/20 text-primary"
                          >
                            LVL {entry.level}
                          </Badge>
                        </div>
                      </div>
                    </Link>

                    <div className="text-right">
                      <div className="text-xl font-black italic text-primary">
                        {category === "hours"
                          ? formatSeconds(entry.score)
                          : entry.score.toLocaleString()}
                      </div>
                      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                        {category === "lessons"
                          ? "Lessons"
                          : category === "hours"
                          ? "Time Spent"
                          : category === "social"
                          ? "Activity"
                          : category === "level"
                          ? "Level"
                          : "Requests"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
