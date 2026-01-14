"use client";

import { useEffect, useState } from "react";
import { getUserQuests } from "@/app/actions/gamification";
import { QuestSidebar } from "@/app/dashboard/user/[userId]/_components/QuestSidebar";

interface UserQuestProgress {
  id: string;
  currentValue: number;
  completed: boolean;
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

  useEffect(() => {
    async function fetchQuests() {
      const data = await getUserQuests();
      if (data) {
        setQuestProgress(data as unknown as UserQuestProgress[]);
      }
    }
    fetchQuests();
  }, []);

  return <QuestSidebar questProgress={questProgress} variant="header" />;
}
