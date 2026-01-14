"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import {
  checkAndResetQuests,
  updateQuestProgress,
  seedQuests,
} from "@/lib/gamification";
import { QuestType } from "@/lib/generated/prisma";

export async function heartbeat() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return { status: "error", message: "Unauthorized" };

  const userId = session.user.id;

  try {
    // 1. Ensure quests are seeded (first time ever)
    await seedQuests();

    // 2. Check and reset daily quests
    await checkAndResetQuests(userId);

    // 3. Increment time spent (60 seconds)
    await prisma.user.update({
      where: { id: userId },
      data: {
        timeSpent: {
          increment: 60,
        },
      },
    });

    // 4. Update quest progress for time spent
    await updateQuestProgress(userId, QuestType.TIME_SPENT, 60);

    return { status: "success" };
  } catch (error) {
    console.error("Heartbeat error:", error);
    return { status: "error", message: "Failed to process heartbeat" };
  }
}

export async function getUserQuests() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return null;

  try {
    const userId = session.user.id;

    // Ensure quests are seeded and user has daily assignments
    await seedQuests();
    await checkAndResetQuests(userId);

    const progress = await prisma.userQuestProgress.findMany({
      where: { userId },
      include: {
        quest: true,
      },
      orderBy: {
        quest: {
          xpReward: "desc",
        },
      },
    });

    return progress;
  } catch (error) {
    console.error("Failed to fetch user quests:", error);
    return null;
  }
}
