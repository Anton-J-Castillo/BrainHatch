"use client";

import { useState, useEffect, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UsernameDisplay } from "@/components/cosmetics/UsernameDisplay";
import {
  IconTrophy,
  IconMessage,
  IconFileText,
  IconClock,
  IconCrown,
  IconMedal,
  IconLoader2,
  IconSparkles,
  IconPencil,
} from "@tabler/icons-react";
import {
  getLeaderboard,
  LeaderboardType,
  LeaderboardUser,
} from "@/app/actions/leaderboard";
import { cn } from "@/lib/utils";

interface CommunityLeaderboardProps {
  initialType?: LeaderboardType;
  className?: string;
  maxHeight?: string; // e.g. "max-h-[360px]"
  title?: string;
  description?: string;
}

export function CommunityLeaderboard({
  initialType = "forums",
  className,
  maxHeight = "max-h-[360px]",
  title = "Community Leaderboards",
  description = "Top contributors across the platform",
}: CommunityLeaderboardProps) {
  const [activeTab, setActiveTab] = useState<LeaderboardType>(initialType);
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const tabs = [
    {
      id: "forums" as LeaderboardType,
      label: "Forum Posts",
      icon: IconPencil,
      badgeColor: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    },
    {
      id: "resources" as LeaderboardType,
      label: "Most Resources",
      icon: IconFileText,
      badgeColor: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    },
    {
      id: "time" as LeaderboardType,
      label: "Time Spent",
      icon: IconClock,
      badgeColor: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    },
  ];

  useEffect(() => {
    let isMounted = true;
    startTransition(async () => {
      setLoading(true);
      const res = await getLeaderboard(activeTab);
      if (isMounted) {
        setUsers(res);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  const getRankBadge = (index: number) => {
    switch (index) {
      case 0:
        return (
          <div className="size-6 rounded-full bg-amber-400/20 text-amber-500 border border-amber-400/40 flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            <IconCrown className="size-3.5" />
          </div>
        );
      case 1:
        return (
          <div className="size-6 rounded-full bg-slate-300/20 text-slate-400 border border-slate-300/40 flex items-center justify-center font-bold text-xs shrink-0">
            <IconMedal className="size-3.5" />
          </div>
        );
      case 2:
        return (
          <div className="size-6 rounded-full bg-amber-700/20 text-amber-600 border border-amber-700/40 flex items-center justify-center font-bold text-xs shrink-0">
            <IconMedal className="size-3.5" />
          </div>
        );
      default:
        return (
          <div className="size-6 rounded-full bg-muted/60 text-muted-foreground flex items-center justify-center font-semibold text-xs shrink-0">
            {index + 1}
          </div>
        );
    }
  };

  return (
    <Card className={cn("border border-border/80 shadow-xs bg-card/60 backdrop-blur-sm overflow-hidden", className)}>
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <IconTrophy className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold tracking-tight">
                {title}
              </CardTitle>
              {description && (
                <p className="text-[11px] text-muted-foreground">{description}</p>
              )}
            </div>
          </div>
          {loading && (
            <IconLoader2 className="size-4 animate-spin text-muted-foreground" />
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                    : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50"
                )}
              >
                <Icon className="size-3" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-0">
        {/* Scrollable Container with Fixed Good Size */}
        <div
          className={cn(
            "overflow-y-auto space-y-2 pr-1.5 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/40",
            maxHeight
          )}
        >
          {loading ? (
            <div className="py-8 text-center text-xs text-muted-foreground space-y-2">
              <IconLoader2 className="size-5 animate-spin mx-auto text-primary" />
              <p>Updating leaderboard stats...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground space-y-1">
              <IconSparkles className="size-5 mx-auto text-muted-foreground/60" />
              <p>No activity recorded yet.</p>
              <p className="text-[11px]">Start chatting or posting to climb the leaderboard!</p>
            </div>
          ) : (
            users.map((user, idx) => (
              <div
                key={user.id}
                className={cn(
                  "flex items-center justify-between gap-3 p-2.5 rounded-lg border transition-colors",
                  idx === 0
                    ? "bg-amber-500/5 border-amber-500/30 hover:bg-amber-500/10"
                    : idx === 1
                    ? "bg-slate-400/5 border-slate-400/20 hover:bg-slate-400/10"
                    : idx === 2
                    ? "bg-amber-700/5 border-amber-700/20 hover:bg-amber-700/10"
                    : "bg-background/50 border-border/40 hover:bg-muted/30"
                )}
              >
                {/* Rank & User Info */}
                <div className="flex items-center gap-2.5 min-w-0">
                  {getRankBadge(idx)}

                  <Avatar className="size-7 border border-border/60 shrink-0">
                    <AvatarImage src={user.image || ""} />
                    <AvatarFallback className="text-[10px] font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <UsernameDisplay
                      name={user.name}
                      level={user.level}
                      effect={user.usernameEffect}
                      className="font-semibold text-xs leading-tight truncate block"
                    />
                    <span className="text-[10px] text-muted-foreground">
                      Level {user.level}
                    </span>
                  </div>
                </div>

                {/* Score Tag */}
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] py-0 px-2 h-5 font-semibold shrink-0",
                    tabs.find((t) => t.id === activeTab)?.badgeColor
                  )}
                >
                  {user.formattedScore}
                </Badge>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
