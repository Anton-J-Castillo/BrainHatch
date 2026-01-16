"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  IconFileDescription,
  IconTarget,
  IconFlame,
  IconChevronRight,
  IconCircleCheck,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useTransition } from "react";
import { claimQuestRewardAction } from "@/app/actions/gamification";
import { toast } from "sonner";

interface Quest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  bpReward: number;
  type: string;
  target: number;
}

interface UserQuestProgress {
  id: string;
  currentValue: number;
  completed: boolean;
  claimed: boolean;
  quest: Quest;
}

interface QuestSidebarProps {
  questProgress: UserQuestProgress[];
  variant?: "fixed" | "header";
  onClaim?: () => void;
}

export function QuestSidebar({
  questProgress,
  variant = "fixed",
  onClaim,
}: QuestSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const activeQuests = questProgress; // Show all quests for the day
  const completedCount = activeQuests.filter((p) => p.completed).length;
  const allClaimed =
    activeQuests.length > 0 && activeQuests.every((p) => p.claimed);

  const handleClaim = (progressId: string) => {
    startTransition(async () => {
      const result = await claimQuestRewardAction(progressId);
      if (result.status === "success") {
        toast.success(result.message);
        onClaim?.();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {variant === "fixed" ? (
          <Button
            variant="ghost"
            size="icon"
            className="fixed right-0 top-1/2 -translate-y-1/2 h-16 w-10 bg-primary/95 text-primary-foreground rounded-l-2xl border-y border-l shadow-2xl hover:w-12 transition-all group z-50"
          >
            <IconFileDescription className="size-6 group-hover:scale-110 transition-transform" />
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="icon"
            className="size-9 rounded-xl transition-all hover:scale-105 active:scale-95 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
          >
            <IconFileDescription className="size-5" />
          </Button>
        )}
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[350px] sm:w-[400px] border-l bg-background/95 backdrop-blur-xl p-0"
      >
        <div className="h-full flex flex-col">
          <SheetHeader className="p-6 border-b bg-linear-to-r from-primary/10 to-transparent">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-2 text-2xl font-black italic tracking-tight">
                <IconFileDescription className="size-8 text-primary" />
                DAILY QUESTS
              </SheetTitle>
              <div className="bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full border border-primary/20">
                {completedCount}/{activeQuests.length}
              </div>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {activeQuests.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center space-y-4 opacity-50">
                <IconTarget size={64} className="text-muted-foreground" />
                <p className="text-lg font-medium">No active quests today.</p>
                <p className="text-sm">
                  Check back later or complete some lessons!
                </p>
              </div>
            ) : (
              activeQuests.map((p) => {
                const percentage = Math.min(
                  100,
                  Math.floor((p.currentValue / p.quest.target) * 100)
                );

                return (
                  <div
                    key={p.id}
                    className={cn(
                      "group relative space-y-4 p-5 rounded-2xl border transition-all duration-300",
                      p.claimed
                        ? "bg-muted/50 border-muted opacity-60"
                        : p.completed
                        ? "bg-green-500/5 border-green-500/20 grayscale-0"
                        : "bg-muted/30 border-border hover:border-primary/50 hover:bg-muted/50"
                    )}
                  >
                    {p.completed && (
                      <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1 shadow-lg ring-4 ring-background">
                        <IconCircleCheck size={16} />
                      </div>
                    )}

                    <div className="space-y-1">
                      <h4 className="font-bold text-lg leading-tight flex items-center justify-between">
                        {p.quest.title}
                      </h4>
                      <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                        {p.quest.description}
                      </p>
                    </div>

                    {!p.claimed ? (
                      <>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                            <span
                              className={
                                p.completed ? "text-green-500" : "text-primary"
                              }
                            >
                              {p.currentValue} / {p.quest.target}
                            </span>
                            <span className="text-muted-foreground">
                              {percentage}%
                            </span>
                          </div>
                          <Progress
                            value={percentage}
                            className="h-3 rounded-full bg-muted shadow-inner"
                            indicatorClassName={cn(
                              "transition-all duration-500",
                              p.completed ? "bg-green-500" : "bg-primary"
                            )}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 bg-primary/10 px-2 py-1 rounded-lg border border-primary/20">
                              <span className="text-xs font-bold text-primary">
                                +{p.quest.xpReward} XP
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-yellow-500/10 px-2 py-1 rounded-lg border border-yellow-500/20">
                              <span className="text-xs font-bold text-yellow-600">
                                +{p.quest.bpReward} BP
                              </span>
                            </div>
                          </div>

                          {p.completed && (
                            <Button
                              size="sm"
                              className="h-8 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-xs"
                              onClick={() => handleClaim(p.id)}
                              disabled={isPending}
                            >
                              {isPending ? "Claiming..." : "Claim Reward"}
                            </Button>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="pt-2 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20">
                        <p className="text-[11px] text-green-700 font-bold italic leading-tight uppercase tracking-tight">
                          This reward has been claimed, come back tomorrow for
                          new quests.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {allClaimed && (
              <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <IconCircleCheck className="size-5 text-green-500 shrink-0" />
                <p className="text-xs text-green-700 leading-relaxed font-bold italic">
                  AMAZING! You&apos;ve completed all of today&apos;s challenges.
                  Get some rest, more quests await you tomorrow!
                </p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 flex items-start gap-3">
              <IconFlame className="size-5 text-orange-500 shrink-0" />
              <p className="text-xs text-orange-700/80 leading-relaxed font-medium">
                Quests reset daily at 12 AM PST. Complete them all to maximize
                your rewards and level up faster!
              </p>
            </div>
          </div>

          <div className="p-6 border-t bg-muted/20">
            <Button
              className="w-full h-12 rounded-xl text-lg font-bold shadow-xl shadow-primary/20"
              onClick={() => setIsOpen(false)}
            >
              Keep Exploring
              <IconChevronRight size={20} className="ml-2" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
