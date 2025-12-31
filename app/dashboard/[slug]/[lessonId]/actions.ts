"use server";

import { requireUser } from "@/app/data/user/require-user";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { emitNotification } from "@/app/actions/notifications";
import { type BadgeConfig } from "@/components/cosmetics/UserBadge";

export async function markLessonComplete(
  lessonId: string,
  slug: string,
  score?: number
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
        completed: true,
        score: score,
      },
      create: {
        lessonId: lessonId,
        userId: session.id,
        completed: true,
        score: score,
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
      message: "Failed to mark lesson as complete",
    };
  }
}

export async function unmarkLessonComplete(
  lessonId: string,
  slug: string
): Promise<ApiResponse> {
  const session = await requireUser();

  try {
    await prisma.lessonProgress.delete({
      where: {
        userId_lessonId: {
          userId: session.id,
          lessonId: lessonId,
        },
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
