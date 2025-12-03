"use server";

import { requireUser } from "@/app/data/user/require-user";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function markLessonComplete(
  lessonId: string,
  slug: string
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
      },
      create: {
        lessonId: lessonId,
        userId: session.id,
        completed: true,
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
        await prisma.notification.create({
          data: {
            userId: parentComment.userId,
            type: "COMMENT_REPLY",
            title: "New Reply",
            message: `${
              session.user.name || "Someone"
            } replied to your comment`,
            link: `/dashboard/${lesson.Chapter.Course.slug}/${lessonId}`,
            read: false,
          },
        });
      }
    }
  }

  revalidatePath(`/dashboard/[slug]/[lessonId]`);
  return comment;
}

export async function getComments(lessonId: string) {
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
        },
      },
      replies: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              email: true, // Add this line
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return comments;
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
  });

  if (!comment) {
    throw new Error("Comment not found");
  }

  // Allow deletion if user is admin OR comment owner
  const isAdmin = session.user.role === "admin";
  const isOwner = comment.userId === session.user.id;

  if (!isAdmin && !isOwner) {
    throw new Error("Unauthorized");
  }

  await prisma.comment.delete({
    where: { id: commentId },
  });

  revalidatePath(`/dashboard/[slug]/[lessonId]`);
}
