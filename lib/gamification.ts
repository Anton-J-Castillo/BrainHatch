import { prisma } from "@/lib/db";
import { QuestType } from "@/lib/generated/prisma";

export const INITIAL_XP_REQUIREMENT = 500;
export const XP_INCREMENT_PER_LEVEL = 500;

/**
 * Calculates the total XP required to reach a specific level.
 * Level 1: 0 XP
 * Level 2: 500 XP
 * Level 3: 1500 XP (500 + 1000)
 * Level 4: 3000 XP (500 + 1000 + 1500)
 */
export function getXPForLevel(level: number): number {
  if (level <= 1) return 0;
  let totalXP = 0;
  for (let i = 1; i < level; i++) {
    totalXP += i * XP_INCREMENT_PER_LEVEL;
  }
  return totalXP;
}

/**
 * Calculates current level based on total XP.
 */
export function calculateLevel(totalXP: number): number {
  let level = 1;
  while (totalXP >= getXPForLevel(level + 1)) {
    level++;
  }
  return level;
}

/**
 * Returns XP progress within the current level.
 */
export function getLevelProgress(totalXP: number) {
  const currentLevel = calculateLevel(totalXP);
  const xpForCurrentLevel = getXPForLevel(currentLevel);
  const xpForNextLevel = getXPForLevel(currentLevel + 1);

  const xpProgress = totalXP - xpForCurrentLevel;
  const xpTarget = xpForNextLevel - xpForCurrentLevel;

  return {
    level: currentLevel,
    currentXP: xpProgress,
    targetXP: xpTarget,
    percentage: Math.min(100, Math.floor((xpProgress / xpTarget) * 100)),
  };
}

/**
 * Awards XP to a user and levels them up if necessary.
 */
export async function awardXP(userId: string, amount: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { xp: true, level: true },
  });

  if (!user) return;

  const newTotalXP = user.xp + amount;
  const newLevel = calculateLevel(newTotalXP);

  await prisma.user.update({
    where: { id: userId },
    data: {
      xp: newTotalXP,
      level: newLevel,
    },
  });

  return {
    leveledUp: newLevel > user.level,
    newLevel,
    newXP: newTotalXP,
  };
}

/**
 * Updates progress for a specific quest type for the user.
 */
export async function updateQuestProgress(
  userId: string,
  type: QuestType,
  increment: number = 1
) {
  // Check if quests need reset (could be handled here or in a heartbeat)
  await checkAndResetQuests(userId);

  const activeQuests = await prisma.userQuestProgress.findMany({
    where: {
      userId,
      completed: false,
      quest: {
        type: type,
      },
    },
    include: {
      quest: true,
    },
  });

  for (const progress of activeQuests) {
    const newValue = progress.currentValue + increment;
    const isCompleted = newValue >= progress.quest.target;

    await prisma.userQuestProgress.update({
      where: { id: progress.id },
      data: {
        currentValue: newValue,
        completed: isCompleted,
      },
    });

    if (isCompleted) {
      // Note: Rewards are now claimed manually via claimQuestReward
    }
  }
}

/**
 * Claims the reward for a completed quest.
 */
export async function claimQuestReward(userId: string, progressId: string) {
  const progress = await prisma.userQuestProgress.findUnique({
    where: { id: progressId },
    include: { quest: true },
  });

  if (!progress || progress.userId !== userId) {
    throw new Error("Quest progress not found");
  }

  if (!progress.completed) {
    throw new Error("Quest is not completed yet");
  }

  if (progress.claimed) {
    throw new Error("Reward already claimed");
  }

  // 1. Award XP
  await awardXP(userId, progress.quest.xpReward);

  // 2. Award BrainPoints
  await prisma.user.update({
    where: { id: userId },
    data: {
      brainPoints: {
        increment: progress.quest.bpReward,
      },
    },
  });

  // 3. Mark as claimed
  await prisma.userQuestProgress.update({
    where: { id: progressId },
    data: { claimed: true },
  });

  return {
    xp: progress.quest.xpReward,
    bp: progress.quest.bpReward,
  };
}

/**
 * Checks if daily quests need to be reset and assigns new ones if they do.
 */
export async function checkAndResetQuests(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { lastQuestReset: true },
  });

  if (!user) return;

  const now = new Date();
  const lastReset = user.lastQuestReset || new Date(0);

  // Check if user has any quests assigned
  const questCount = await prisma.userQuestProgress.count({
    where: { userId },
  });

  // Reset if last reset was on a different day OR they have no quests assigned
  if (now.toDateString() !== lastReset.toDateString() || questCount === 0) {
    // 0. Auto-claim completed but unclaimed quests before reset
    const unclaimedQuests = await prisma.userQuestProgress.findMany({
      where: {
        userId,
        completed: true,
        claimed: false,
      },
      include: { quest: true },
    });

    for (const q of unclaimedQuests) {
      await awardXP(userId, q.quest.xpReward);
      await prisma.user.update({
        where: { id: userId },
        data: {
          brainPoints: {
            increment: q.quest.bpReward,
          },
        },
      });
    }

    // 1. Delete old progress for this user
    await prisma.userQuestProgress.deleteMany({
      where: { userId },
    });

    // 2. Select 3 random quests (for simplicity, we grab all and pick 3, or use a specific set)
    const allQuests = await prisma.quest.findMany();
    const shuffled = allQuests.sort(() => 0.5 - Math.random());
    const selectedQuests = shuffled.slice(0, 3);

    // 3. Create new progress entries
    for (const quest of selectedQuests) {
      await prisma.userQuestProgress.create({
        data: {
          userId,
          questId: quest.id,
          currentValue: 0,
          completed: false,
        },
      });
    }

    // 4. Update lastQuestReset
    await prisma.user.update({
      where: { id: userId },
      data: { lastQuestReset: now },
    });
  }
}

/**
 * Helper to initialize some default quests if they don't exist.
 */
export async function seedQuests() {
  const questCount = await prisma.quest.count();
  if (questCount > 0) return;

  const defaultQuests = [
    {
      title: "Daily Learner",
      description: "Complete 3 lessons today",
      xpReward: 100,
      bpReward: 50,
      type: QuestType.LESSON_COMPLETION,
      target: 3,
    },
    {
      title: "Fast Finisher",
      description: "Complete 5 lessons today",
      xpReward: 200,
      bpReward: 100,
      type: QuestType.LESSON_COMPLETION,
      target: 5,
    },
    {
      title: "Deep Dive",
      description: "Spend 30 minutes learning",
      xpReward: 200,
      bpReward: 100,
      type: QuestType.TIME_SPENT,
      target: 1800, // 30 minutes in seconds
    },
    {
      title: "Social Butterfly",
      description: "Post 2 comments in the forum",
      xpReward: 50,
      bpReward: 25,
      type: QuestType.FORUM_POST,
      target: 2,
    },
    {
      title: "Quick Sprint",
      description: "Complete 1 lesson",
      xpReward: 50,
      bpReward: 20,
      type: QuestType.LESSON_COMPLETION,
      target: 1,
    },
    {
      title: "Stay Awhile",
      description: "Spend 10 minutes on the platform",
      xpReward: 50,
      bpReward: 30,
      type: QuestType.TIME_SPENT,
      target: 600, // 10 minutes
    },
    {
      title: "The Scholar",
      description: "Complete 10 lessons",
      xpReward: 500,
      bpReward: 250,
      type: QuestType.LESSON_COMPLETION,
      target: 10,
    },
  ];

  for (const q of defaultQuests) {
    await prisma.quest.create({ data: q });
  }
}
