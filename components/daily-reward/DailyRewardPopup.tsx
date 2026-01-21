"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  getDailyRewardStatus,
  claimDailyReward,
} from "@/app/actions/daily-reward";
import { toast } from "sonner";
import { Gift, Check, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyRewardPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  autoShowOnMount?: boolean;
}

export function DailyRewardPopup({
  open,
  onOpenChange,
  autoShowOnMount = false,
}: DailyRewardPopupProps) {
  const [status, setStatus] = useState<{
    canClaim: boolean;
    currentStreak: number;
    nextDay: number;
    nextReward: { day: number; bp: number; label: string };
    nextResetTime: string;
    allRewards: Array<{ day: number; bp: number; label: string }>;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    loadStatus();
  }, []);

  useEffect(() => {
    if (autoShowOnMount && status?.canClaim) {
      onOpenChange(true);
    }
  }, [status, autoShowOnMount, onOpenChange]);

  useEffect(() => {
    if (!status?.nextResetTime) return;

    const updateCountdown = () => {
      const now = new Date().getTime();
      const target = new Date(status.nextResetTime).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setCountdown("00:00:00");
        loadStatus(); // Reload status when countdown reaches 0
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdown(
        `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [status?.nextResetTime]);

  async function loadStatus() {
    setLoading(true);
    try {
      const result = await getDailyRewardStatus();
      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      setStatus(result);
    } catch {
      toast.error("Failed to load daily rewards");
    } finally {
      setLoading(false);
    }
  }

  async function handleClaim() {
    setClaiming(true);
    try {
      const result = await claimDailyReward();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`Claimed ${result.reward} BP! Day ${result.day} streak!`);
        await loadStatus();
      }
    } catch {
      toast.error("Failed to claim reward");
    } finally {
      setClaiming(false);
    }
  }

  if (loading || !status) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Gift className="size-6 text-primary" />
            Daily Rewards
          </DialogTitle>
          <DialogDescription>
            Claim your daily reward and build your streak!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Countdown Timer */}
          <div className="bg-muted rounded-lg p-4 text-center">
            <p className="text-sm text-muted-foreground mb-1">Next reward in</p>
            <p className="text-3xl font-bold font-mono text-primary">
              {countdown}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Resets at 12:00 AM PST
            </p>
          </div>

          {/* 7-Day Grid */}
          <div className="grid grid-cols-7 gap-2">
            {status.allRewards.map((reward, index) => {
              const dayNumber = index + 1;
              const isClaimed = dayNumber < status.nextDay;
              const isToday = dayNumber === status.nextDay;
              const isLocked = dayNumber > status.nextDay;

              return (
                <div
                  key={dayNumber}
                  className={cn(
                    "aspect-square rounded-lg border-2 flex flex-col items-center justify-center p-2 transition-all",
                    isClaimed &&
                      "bg-green-100 dark:bg-green-900/30 border-green-500",
                    isToday &&
                      "bg-primary/10 border-primary ring-2 ring-primary ring-offset-2",
                    isLocked &&
                      "bg-muted border-muted-foreground/20 opacity-60",
                  )}
                >
                  {isClaimed ? (
                    <Check className="size-5 text-green-600 dark:text-green-400 mb-1" />
                  ) : isToday ? (
                    <Sparkles className="size-5 text-primary mb-1" />
                  ) : (
                    <Lock className="size-4 text-muted-foreground mb-1" />
                  )}
                  <p className="text-xs font-semibold">Day {dayNumber}</p>
                  <p className="text-[10px] font-bold text-primary">
                    {reward.bp} BP
                  </p>
                </div>
              );
            })}
          </div>

          {/* Current Streak Info */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Current Streak:{" "}
              <span className="font-bold text-foreground">
                {status.currentStreak}{" "}
                {status.currentStreak === 1 ? "day" : "days"}
              </span>
            </p>
          </div>

          {/* Claim Button */}
          <Button
            onClick={handleClaim}
            disabled={!status.canClaim || claiming}
            className="w-full"
            size="lg"
          >
            {claiming ? (
              "Claiming..."
            ) : status.canClaim ? (
              <>
                <Gift className="mr-2 size-5" />
                Claim {status.nextReward.bp} BP
              </>
            ) : (
              "Already Claimed Today"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
