"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// Helper to get the next 12 AM PST
function getNextResetTime(): Date {
  const now = new Date();
  const pstOffset = -8 * 60; // PST is UTC-8

  // Convert current time to PST
  const nowPST = new Date(
    now.getTime() + (pstOffset + now.getTimezoneOffset()) * 60000,
  );

  // Get next midnight PST
  const nextMidnight = new Date(nowPST);
  nextMidnight.setHours(24, 0, 0, 0);

  // Convert back to UTC
  return new Date(nextMidnight.getTime() - pstOffset * 60000);
}

// Helper to check if a date is "today" in PST
function isSameDayPST(date1: Date, date2: Date): boolean {
  const pstOffset = -8 * 60;

  const d1PST = new Date(
    date1.getTime() + (pstOffset + date1.getTimezoneOffset()) * 60000,
  );
  const d2PST = new Date(
    date2.getTime() + (pstOffset + date2.getTimezoneOffset()) * 60000,
  );

  return (
    d1PST.getFullYear() === d2PST.getFullYear() &&
    d1PST.getMonth() === d2PST.getMonth() &&
    d1PST.getDate() === d2PST.getDate()
  );
}

// Reward tiers by day
const REWARD_TIERS = [
  { day: 1, bp: 50, label: "Day 1" },
  { day: 2, bp: 75, label: "Day 2" },
  { day: 3, bp: 100, label: "Day 3" },
  { day: 4, bp: 125, label: "Day 4" },
  { day: 5, bp: 150, label: "Day 5" },
  { day: 6, bp: 200, label: "Day 6" },
  { day: 7, bp: 500, label: "Day 7 (Bonus!)" },
];

export async function getDailyRewardStatus(): Promise<
  | { error: string }
  | {
      canClaim: boolean;
      currentStreak: number;
      nextDay: number;
      nextReward: { day: number; bp: number; label: string };
      nextResetTime: string;
      allRewards: Array<{ day: number; bp: number; label: string }>;
    }
> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      lastDailyRewardClaim: true,
      dailyRewardStreak: true,
    },
  });

  if (!user) {
    return { error: "User not found" };
  }

  const now = new Date();
  const lastClaim = user.lastDailyRewardClaim;
  let currentStreak = user.dailyRewardStreak;
  let canClaim = true;

  if (lastClaim) {
    // Check if already claimed today
    if (isSameDayPST(lastClaim, now)) {
      canClaim = false;
    }

    // Check if streak should reset (missed more than 1 day)
    const hoursSinceLastClaim =
      (now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60);
    if (hoursSinceLastClaim > 48) {
      currentStreak = 0;
    }
  }

  const nextDay = Math.min((currentStreak % 7) + 1, 7);
  const nextReward = REWARD_TIERS[nextDay - 1];
  const nextResetTime = getNextResetTime();

  return {
    canClaim,
    currentStreak,
    nextDay,
    nextReward,
    nextResetTime: nextResetTime.toISOString(),
    allRewards: REWARD_TIERS,
  };
}

export async function claimDailyReward() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      lastDailyRewardClaim: true,
      dailyRewardStreak: true,
      brainPoints: true,
    },
  });

  if (!user) {
    return { error: "User not found" };
  }

  const now = new Date();
  const lastClaim = user.lastDailyRewardClaim;
  let newStreak = user.dailyRewardStreak;

  // Check if already claimed today
  if (lastClaim && isSameDayPST(lastClaim, now)) {
    return { error: "Already claimed today" };
  }

  // Check if streak should reset
  if (lastClaim) {
    const hoursSinceLastClaim =
      (now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60);
    if (hoursSinceLastClaim > 48) {
      newStreak = 0;
    }
  }

  // Increment streak
  newStreak = (newStreak % 7) + 1;

  // Get reward for this day
  const reward = REWARD_TIERS[newStreak - 1];

  // Update user
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      lastDailyRewardClaim: now,
      dailyRewardStreak: newStreak,
      brainPoints: {
        increment: reward.bp,
      },
    },
  });

  revalidatePath("/dashboard");

  return {
    success: true,
    reward: reward.bp,
    newStreak,
    day: newStreak,
  };
}
