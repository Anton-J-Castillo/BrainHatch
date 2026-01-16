"use client";

import { useEffect, useState, useCallback } from "react";
import { getUserQuests } from "@/app/actions/gamification";
import { QuestSidebar } from "@/app/dashboard/user/[userId]/_components/QuestSidebar";

interface UserQuestProgress {
  id: string;
  currentValue: number;
  completed: boolean;
  claimed: boolean;
  quest: {
    id: string;
    title: string;
    description: string;
    xpReward: number;
    bpReward: number;
    type: string;
    target: number;
  };
}

export function HeaderQuestTrigger() {
  const [questProgress, setQuestProgress] = useState<UserQuestProgress[]>([]);

  const fetchQuests = useCallback(async () => {
    const data = await getUserQuests();
    if (data) {
      setQuestProgress(data as unknown as UserQuestProgress[]);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuests();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchQuests]);

  return (
    <QuestSidebar
      questProgress={questProgress}
      variant="header"
      onClaim={fetchQuests}
    />
  );
}
