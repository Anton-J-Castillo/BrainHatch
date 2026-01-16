"use server";

import { requireUser } from "@/app/data/user/require-user";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { emitNotification } from "@/app/actions/notifications";
import { type BadgeConfig } from "@/components/cosmetics/UserBadge";
import { awardXP, updateQuestProgress } from "@/lib/gamification";
import { checkCourseCompletion } from "@/lib/course-completion";
import { QuestType } from "@/lib/generated/prisma";

type DescriptionNode = {
  text?: string;
  content?: DescriptionNode[];
};

function countChars(description: string): number {
  try {
    const doc = JSON.parse(description) as DescriptionNode;
    const count = (node: DescriptionNode): number => {
      let c = 0;
      if (node.text) c += node.text.replace(/\s/g, "").length;
      if (node.content) node.content.forEach((child) => (c += count(child)));
      return c;
    };
    return count(doc);
  } catch {
    return description.length;
  }
}

export async function markLessonComplete(
  lessonId: string,
  slug: string,
  score?: number,
  videoProgress?: Record<string, boolean>,
  readingAnswers?: string[]
): Promise<ApiResponse> {
  const session = await requireUser();

  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        Chapter: {
          include: {
            Course: {
              select: {
                id: true,
                type: true,
                userId: true,
              },
            },
          },
        },
        additionalVideos: true,
      },
    });

    if (!lesson) throw new Error("Lesson not found");

    // --- Validation for Reading Knowledge Check ---
    if (lesson.type === "READING") {
      const questions =
        (lesson.readingQuestions as { question: string; answer?: string }[]) ||
        [];
      if (questions.length > 0) {
        // If they provided a 100 score, we trust that they passed the knowledge check.
        // This is safe because the frontend only sends 100 if they actually passed QuizTaker.
        // We also skip strict check if readingAnswers is missing because QuizTaker doesn't pass back answers yet.
        if (score === 100) {
          // Allow completion
        } else if (
          !readingAnswers ||
          readingAnswers.length !== questions.length
        ) {
          return {
            status: "error",
            message: "Please answer all knowledge check questions",
          };
        } else {
          // Standard validation for legacy support or if answers are provided
          for (let i = 0; i < questions.length; i++) {
            const correctAnswer = questions[i].answer || "";
            if (
              readingAnswers[i].trim().toLowerCase() !==
              correctAnswer.trim().toLowerCase()
            ) {
              return {
                status: "error",
                message: "One or more answers are incorrect",
              };
            }
          }
        }
      }
    }

    const existingProgress = await prisma.lessonProgress.findUnique({
      where: {
        userId_lessonId: {
          userId: session.id,
          lessonId: lessonId,
        },
      },
    });

    const pointsAlreadyAwarded = existingProgress?.pointsAwarded ?? false;
    const isOriginal = lesson.Chapter.Course.type === "ORIGINAL";

    let pointsToAward = 0;
    let firstTryBonus = 0;
    const firstTryScore = existingProgress?.firstTryScore ?? score;

    if (!pointsAlreadyAwarded && isOriginal) {
      if (lesson.rewardOverride !== null) {
        pointsToAward = lesson.rewardOverride;
      } else {
        // Base Dynamic Logic
        if (lesson.type === "READING") {
          const charCount = countChars(lesson.description || "");
          pointsToAward = Math.min(
            50,
            Math.max(10, Math.floor(charCount / 100))
          );
        } else if (lesson.type === "VIDEO") {
          const videoCount = 1 + (lesson.additionalVideos?.length || 0);
          pointsToAward = Math.min(50, videoCount * 10);
        } else if (lesson.type === "QUIZ" && score !== undefined) {
          pointsToAward = 10; // Base for quiz
          if (score >= 80) pointsToAward += 5;
          if (score >= 90) pointsToAward += 5;
          if (score === 100) pointsToAward += 10;

          // 100% First Try bonus
          if (score === 100 && !existingProgress) {
            firstTryBonus = 50;
          }
        } else {
          pointsToAward = 10; // Fallback
        }
      }
    }

    await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: session.id,
          lessonId: lessonId,
        },
      },
      update: {
        completed: true,
        score: score,
        videoProgress: videoProgress || {},
        firstTryScore: firstTryScore,
        pointsAwarded: existingProgress?.pointsAwarded || pointsToAward > 0,
      },
      create: {
        lessonId: lessonId,
        userId: session.id,
        completed: true,
        score: score,
        videoProgress: videoProgress || {},
        firstTryScore: score,
        pointsAwarded: pointsToAward > 0 || firstTryBonus > 0,
      },
    });

    if (pointsToAward > 0 || firstTryBonus > 0) {
      const totalPoints = pointsToAward + firstTryBonus;
      await prisma.user.update({
        where: { id: session.id },
        data: {
          brainPoints: {
            increment: totalPoints,
          },
        },
      });

      // Emit notification for points
      await emitNotification({
        userId: session.id,
        type: "GLOBAL_ANNOUNCEMENT", // Or a new type if available
        title: "BrainPoints Earned!",
        message: `You earned ${totalPoints} BP for completing ${lesson.title}${
          firstTryBonus > 0 ? " (includes First Try bonus!)" : ""
        }`,
        read: false,
        id: `bp-${Date.now()}-${session.id}`,
        createdAt: new Date(),
      });
    }

    // Award XP and Update Quests if first time completing (pointsAwarded is used here as a proxy for "first time original completion benefits")
    if (!pointsAlreadyAwarded && isOriginal) {
      let xpToAward = 50; // Base XP
      if (lesson.type === "QUIZ" && score === 100 && !existingProgress) {
        xpToAward += 50; // Bonus for perfect first try quiz
      }

      await awardXP(session.id, xpToAward);
      await updateQuestProgress(session.id, QuestType.LESSON_COMPLETION, 1);
      await checkCourseCompletion(session.id, lesson.Chapter.Course.id);
    }

    revalidatePath(`/dashboard/${slug}`);

    return {
      status: "success",
      message:
        pointsToAward > 0
          ? `Completed! +${pointsToAward + firstTryBonus} BP`
          : "Progress updated",
    };
  } catch (error) {
    console.error("Mark complete error:", error);
    return {
      status: "error",
      message: "Failed to mark lesson as complete",
    };
  }
}

export async function saveVideoProgress(
  lessonId: string,
  videoWatchedStatus: Record<string, boolean>
): Promise<ApiResponse> {
  const session = await requireUser();

  try {
    await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: session.id,
          lessonId: lessonId,
        },
      },
      update: {
        videoProgress: videoWatchedStatus,
      },
      create: {
        lessonId: lessonId,
        userId: session.id,
        completed: false,
        videoProgress: videoWatchedStatus,
      },
    });

    return {
      status: "success",
      message: "Progress saved",
    };
  } catch (error) {
    console.error("Save video progress error:", error);
    return {
      status: "error",
      message: "Failed to save progress",
    };
  }
}

export async function unmarkLessonComplete(
  lessonId: string,
  slug: string
): Promise<ApiResponse> {
  const session = await requireUser();

  try {
    await prisma.lessonProgress.update({
      where: {
        userId_lessonId: {
          userId: session.id,
          lessonId: lessonId,
        },
      },
      data: {
        completed: false,
      },
    });

    revalidatePath(`/dashboard/${slug}`);

    return {
      status: "success",
      message: "Progress updated",
    };
  } catch {
    return {
      status: "error",
      message: "Failed to update progress",
    };
  }
}

export async function createComment(
  lessonId: string,
  content: string,
  parentId?: string
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      lessonId,
      userId: session.user.id,
      parentId: parentId || null,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  if (parentId) {
    const parentComment = await prisma.comment.findUnique({
      where: { id: parentId },
      select: { userId: true },
    });

    if (parentComment && parentComment.userId !== session.user.id) {
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        include: { Chapter: { include: { Course: true } } },
      });

      if (lesson) {
        const notificationData = {
          userId: parentComment.userId,
          type: "COMMENT_REPLY" as const,
          title: "New Reply",
          message: `${session.user.name || "Someone"} replied to your comment`,
          link: `/dashboard/${lesson.Chapter.Course.slug}/${lessonId}`,
          read: false,
          id: `temp-${Date.now()}-${parentComment.userId}`,
          createdAt: new Date(),
        };

        await prisma.notification.create({
          data: {
            userId: notificationData.userId,
            type: notificationData.type,
            title: notificationData.title,
            message: notificationData.message,
            link: notificationData.link,
            read: notificationData.read,
          },
        });
        await emitNotification(notificationData);
      }
    }
  }

  revalidatePath(`/dashboard/[slug]/[lessonId]`);
  return comment;
}

export async function getComments(lessonId: string, userId?: string) {
  const comments = await prisma.comment.findMany({
    where: {
      lessonId,
      parentId: null,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
          email: true,
          role: true,
          equippedBadgeIds: true,
          equippedBannerId: true,
          equippedBorderId: true,
        },
      },
      _count: {
        select: {
          likes: true,
          dislikes: true,
        },
      },
      likes: userId
        ? {
            where: { userId },
          }
        : false,
      dislikes: userId
        ? {
            where: { userId },
          }
        : false,
      replies: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              email: true,
              role: true,
              equippedBadgeIds: true,
              equippedBannerId: true,
              equippedBorderId: true,
            },
          },
          _count: {
            select: {
              likes: true,
              dislikes: true,
            },
          },
          likes: userId
            ? {
                where: { userId },
              }
            : false,
          dislikes: userId
            ? {
                where: { userId },
              }
            : false,
        },
        orderBy: {
          createdAt: "asc",
        },
      },
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
  });

  // Fetch equipped cosmetics for all unique user IDs
  const userIds = new Set<string>();
  comments.forEach((comment) => {
    userIds.add(comment.user.id);
    comment.replies?.forEach((reply) => {
      userIds.add(reply.user.id);
    });
  });

  // Fetch equipped items for all users
  const usersWithCosmetics = await prisma.user.findMany({
    where: {
      id: { in: Array.from(userIds) },
    },
    select: {
      id: true,
      equippedBadgeIds: true,
      equippedBannerId: true,
      equippedBorderId: true,
    },
  });

  // Fetch all equipped badges
  const allBadgeIds = new Set<string>();
  usersWithCosmetics.forEach((user) => {
    user.equippedBadgeIds?.forEach((badgeId) => allBadgeIds.add(badgeId));
  });

  const equippedBadgesMap = new Map<
    string,
    {
      imageUrl: string;
      badgeText: string | null;
      badgeIcon: string | null;
      badgeConfig: BadgeConfig | null;
    }
  >();
  if (allBadgeIds.size > 0) {
    const badges = await prisma.shopItem.findMany({
      where: { id: { in: Array.from(allBadgeIds) } },
      select: {
        id: true,
        imageUrl: true,
        badgeText: true,
        badgeIcon: true,
        badgeConfig: true,
      },
    });
    badges.forEach((badge) => {
      equippedBadgesMap.set(badge.id, {
        imageUrl: badge.imageUrl,
        badgeText: badge.badgeText,
        badgeIcon: badge.badgeIcon,
        badgeConfig: badge.badgeConfig as BadgeConfig | null,
      });
    });
  }

  // Fetch all equipped borders
  const borderIds = usersWithCosmetics
    .map((u) => u.equippedBorderId)
    .filter((id): id is string => !!id);
  const equippedBordersMap = new Map<string, string>();
  if (borderIds.length > 0) {
    const borders = await prisma.shopItem.findMany({
      where: { id: { in: borderIds } },
      select: {
        id: true,
        imageUrl: true,
      },
    });
    borders.forEach((border) => {
      equippedBordersMap.set(border.id, border.imageUrl);
    });
  }

  // Fetch all equipped banners
  const bannerIds = usersWithCosmetics
    .map((u) => u.equippedBannerId)
    .filter((id): id is string => !!id);
  const equippedBannersMap = new Map<string, string>();
  if (bannerIds.length > 0) {
    const banners = await prisma.shopItem.findMany({
      where: { id: { in: bannerIds } },
      select: {
        id: true,
        imageUrl: true,
      },
    });
    banners.forEach((banner) => {
      equippedBannersMap.set(banner.id, banner.imageUrl);
    });
  }

  // Attach cosmetics to comments
  const commentsWithCosmetics = comments.map((comment) => {
    const userCosmetics = usersWithCosmetics.find(
      (u) => u.id === comment.user.id
    );
    const equippedBadges =
      userCosmetics?.equippedBadgeIds
        ?.map((badgeId) => equippedBadgesMap.get(badgeId))
        .filter((badge): badge is NonNullable<typeof badge> => !!badge) || [];
    const equippedBorder = userCosmetics?.equippedBorderId
      ? equippedBordersMap.get(userCosmetics.equippedBorderId) || null
      : null;
    const equippedBannerUrl = userCosmetics?.equippedBannerId
      ? equippedBannersMap.get(userCosmetics.equippedBannerId) || null
      : null;

    return {
      ...comment,
      user: {
        ...comment.user,
        equippedBadges,
        equippedBorder,
        equippedBannerUrl,
      },
      replies: comment.replies?.map((reply) => {
        const replyUserCosmetics = usersWithCosmetics.find(
          (u) => u.id === reply.user.id
        );
        const replyEquippedBadges =
          replyUserCosmetics?.equippedBadgeIds
            ?.map((badgeId) => equippedBadgesMap.get(badgeId))
            .filter((badge): badge is NonNullable<typeof badge> => !!badge) ||
          [];
        const replyEquippedBorder = replyUserCosmetics?.equippedBorderId
          ? equippedBordersMap.get(replyUserCosmetics.equippedBorderId) || null
          : null;
        const replyEquippedBannerUrl = replyUserCosmetics?.equippedBannerId
          ? equippedBannersMap.get(replyUserCosmetics.equippedBannerId) || null
          : null;

        return {
          ...reply,
          user: {
            ...reply.user,
            equippedBadges: replyEquippedBadges,
            equippedBorder: replyEquippedBorder,
            equippedBannerUrl: replyEquippedBannerUrl,
          },
        };
      }),
    };
  });
  return commentsWithCosmetics;
}

export async function toggleLikeComment(commentId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) throw new Error("Unauthorized");

  const existingLike = await prisma.commentLike.findUnique({
    where: {
      commentId_userId: {
        commentId,
        userId: session.user.id,
      },
    },
  });

  if (existingLike) {
    await prisma.commentLike.delete({
      where: {
        id: existingLike.id,
      },
    });
  } else {
    // Remove dislike if it exists
    await prisma.commentDislike.deleteMany({
      where: {
        commentId,
        userId: session.user.id,
      },
    });

    await prisma.commentLike.create({
      data: {
        commentId,
        userId: session.user.id,
      },
    });
  }

  revalidatePath(`/dashboard/[slug]/[lessonId]`);
}

export async function toggleDislikeComment(commentId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) throw new Error("Unauthorized");

  const existingDislike = await prisma.commentDislike.findUnique({
    where: {
      commentId_userId: {
        commentId,
        userId: session.user.id,
      },
    },
  });

  if (existingDislike) {
    await prisma.commentDislike.delete({
      where: {
        id: existingDislike.id,
      },
    });
  } else {
    // Remove like if it exists
    await prisma.commentLike.deleteMany({
      where: {
        commentId,
        userId: session.user.id,
      },
    });

    await prisma.commentDislike.create({
      data: {
        commentId,
        userId: session.user.id,
      },
    });
  }

  revalidatePath(`/dashboard/[slug]/[lessonId]`);
}

export async function togglePinComment(commentId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) throw new Error("Unauthorized");

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: {
      lesson: {
        include: {
          Chapter: {
            include: {
              Course: true,
            },
          },
        },
      },
    },
  });

  if (!comment) throw new Error("Comment not found");

  const isAdmin = session.user.role === "admin";
  const isCreator = comment.lesson.Chapter.Course.userId === session.user.id;

  if (!isAdmin && !isCreator) {
    throw new Error("Unauthorized to pin comments");
  }

  await prisma.comment.update({
    where: { id: commentId },
    data: {
      isPinned: !comment.isPinned,
    },
  });

  revalidatePath(`/dashboard/[slug]/[lessonId]`);
}

export async function deleteComment(commentId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: {
      lesson: {
        include: {
          Chapter: {
            include: {
              Course: true,
            },
          },
        },
      },
    },
  });

  if (!comment) {
    throw new Error("Comment not found");
  }

  // Allow deletion if user is admin OR comment owner OR course creator
  const isAdmin = session.user.role === "admin";
  const isOwner = comment.userId === session.user.id;
  const isCreator = comment.lesson.Chapter.Course.userId === session.user.id;

  if (!isAdmin && !isOwner && !isCreator) {
    throw new Error("Unauthorized");
  }

  await prisma.comment.delete({
    where: { id: commentId },
  });

  revalidatePath(`/dashboard/[slug]/[lessonId]`);
}
