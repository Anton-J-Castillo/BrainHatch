"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import {
  checkAndResetQuests,
  updateQuestProgress,
  seedQuests,
  claimQuestReward,
} from "@/lib/gamification";
import { QuestType } from "@/lib/generated/prisma";
import { revalidatePath } from "next/cache";

export async function heartbeat(courseId?: string) {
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

    // 3. Increment total user time spent (60 seconds)
    await prisma.user.update({
      where: { id: userId },
      data: {
        timeSpent: {
          increment: 60,
        },
      },
    });

    // 4. Increment course-specific time if applicable
    if (courseId) {
      try {
        await prisma.enrollment.update({
          where: {
            userId_courseId: {
              userId,
              courseId,
            },
          },
          data: {
            timeSpent: {
              increment: 60,
            },
          },
        });
      } catch {
        // enrollment might not exist for some reasons (un-enrolled while pulse happened)
      }
    }

    // 5. Update quest progress for time spent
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
      where: {
        userId,
      },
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

export async function claimQuestRewardAction(progressId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return { status: "error", message: "Unauthorized" };

  try {
    const result = await claimQuestReward(session.user.id, progressId);

    // Optional: revalidate any paths if needed
    revalidatePath("/dashboard");

    return {
      status: "success",
      message: `Claimed ${result.xp} XP and ${result.bp} BP!`,
      rewards: result,
    };
  } catch (error) {
    console.error("Claim quest reward error:", error);
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to claim reward",
    };
  }
}
