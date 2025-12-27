"use server";

import { requireCreator } from "@/app/data/auth/require-creator";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import {
  chapterSchema,
  ChapterSchemaType,
  courseSchema,
  CourseSchemaType,
  lessonSchema,
  LessonSchemaType,
} from "@/lib/zodSchemas";
import { request } from "@arcjet/next";
import { revalidatePath } from "next/cache";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 3,
  })
);

async function checkPermission(courseId: string) {
  const session = await requireCreator();

  // If admin, they can edit anything
  if (session.user.role === "admin") {
    return { session, isOwner: true }; // Admin acts as owner
  }

  // Verify ownership
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { userId: true },
  });

  if (!course || course.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  return { session, isOwner: true };
}

export async function editCourseAction(
  data: CourseSchemaType,
  courseId: string
): Promise<ApiResponse> {
  const session = await requireCreator();

  try {
    const req = await request();
    const decision = await aj.protect(req, {
      fingerprint: session.user.id,
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return {
          status: "error",
          message: "You have been blocked due to rate limiting",
        };
      } else {
        return {
          status: "error",
          message: "You are a bot! If this is a mistake, contact our support.",
        };
      }
    }

    const result = courseSchema.safeParse(data);

    if (!result.success) {
      return {
        status: "error",
        message: "Invalid data",
      };
    }

    // Logic for permission:
    // If admin, update where id = courseId.
    // If not admin, update where id = courseId AND userId = session.user.id
    const whereClause: { id: string; userId?: string } = { id: courseId };
    if (session.user.role !== "admin") {
      whereClause.userId = session.user.id;
    }

    await prisma.course.update({
      where: whereClause,
      data: {
        ...result.data,
      },
    });

    revalidatePath(`/dashboard/courses`);
    revalidatePath(`/admin/courses`);

    return {
      status: "success",
      message: "Course updated successfully",
    };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to update course",
    };
  }
}

export async function reorderLessonsAction(
  chapterId: string,
  lessons: { id: string; position: number }[],
  courseId: string
): Promise<ApiResponse> {
  try {
    await checkPermission(courseId);

    if (!lessons || lessons.length === 0) {
      return {
        status: "error",
        message: "No lessons provided for reordering.",
      };
    }

    const updates = lessons.map((lesson) =>
      prisma.lesson.update({
        where: {
          id: lesson.id,
          chapterId: chapterId,
        },
        data: {
          position: lesson.position,
        },
      })
    );

    await prisma.$transaction(updates);

    revalidatePath(`/admin/courses/${courseId}/edit`);
    revalidatePath(`/dashboard/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Lessons reordered successfully",
    };
  } catch {
    return {
      status: "error",
      message: "Failed to reorder lessons",
    };
  }
}

export async function reorderChaptersAction(
  courseId: string,
  chapters: { id: string; position: number }[]
): Promise<ApiResponse> {
  try {
    await checkPermission(courseId);

    if (!chapters || chapters.length === 0) {
      return {
        status: "error",
        message: "No chapters provided for reordering",
      };
    }

    const updates = chapters.map((chapter) =>
      prisma.chapter.update({
        where: {
          id: chapter.id,
          courseId: courseId,
        },
        data: {
          position: chapter.position,
        },
      })
    );

    await prisma.$transaction(updates);

    revalidatePath(`/admin/courses/${courseId}/edit`);
    revalidatePath(`/dashboard/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Chapters reordered successfully",
    };
  } catch {
    return {
      status: "error",
      message: "Failed to reorder chapters",
    };
  }
}

export async function createChapterAction(
  values: ChapterSchemaType
): Promise<ApiResponse> {
  try {
    await checkPermission(values.courseId);

    const result = chapterSchema.safeParse(values);

    if (!result.success) {
      return {
        status: "error",
        message: "Invalid Data",
      };
    }

    await prisma.$transaction(async (tx) => {
      const maxPos = await tx.chapter.findFirst({
        where: {
          courseId: result.data.courseId,
        },
        select: {
          position: true,
        },
        orderBy: {
          position: "desc",
        },
      });

      await tx.chapter.create({
        data: {
          title: result.data.name,
          courseId: result.data.courseId,
          position: (maxPos?.position ?? 0) + 1,
        },
      });
    });

    revalidatePath(`/admin/courses/${result.data.courseId}/edit`);
    revalidatePath(`/dashboard/courses/${result.data.courseId}/edit`);

    return {
      status: "success",
      message: "Chapter created successfully",
    };
  } catch {
    return {
      status: "error",
      message: "Failed to create chapter",
    };
  }
}

export async function createLessonAction(
  values: LessonSchemaType
): Promise<ApiResponse> {
  try {
    await checkPermission(values.courseId);

    const result = lessonSchema.safeParse(values);

    if (!result.success) {
      return {
        status: "error",
        message: "Invalid Data",
      };
    }

    await prisma.$transaction(async (tx) => {
      const maxPos = await tx.lesson.findFirst({
        where: {
          chapterId: result.data.chapterId,
        },
        select: {
          position: true,
        },
        orderBy: {
          position: "desc",
        },
      });

      await tx.lesson.create({
        data: {
          title: result.data.name,
          description: result.data.description,
          type: result.data.type,
          videoKey: result.data.videoKey,
          videoUrl: result.data.videoUrl,
          videoSource: result.data.videoSource,
          thumbnailKey: result.data.thumbnailKey,
          lessonNumber: result.data.lessonNumber || null,
          chapterId: result.data.chapterId,
          position: (maxPos?.position ?? 0) + 1,
        },
      });
    });

    revalidatePath(`/admin/courses/${result.data.courseId}/edit`);
    revalidatePath(`/dashboard/courses/${result.data.courseId}/edit`);

    return {
      status: "success",
      message: "Lesson created successfully",
    };
  } catch {
    return {
      status: "error",
      message: "Failed to create lesson",
    };
  }
}

export async function deleteChapterAction({
  chapterId,
  courseId,
}: {
  chapterId: string;
  courseId: string;
}): Promise<ApiResponse> {
  try {
    await checkPermission(courseId);

    await prisma.chapter.delete({
      where: {
        id: chapterId,
        courseId: courseId, // Extra safety
      },
    });

    revalidatePath(`/admin/courses/${courseId}/edit`);
    revalidatePath(`/dashboard/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Chapter deleted successfully",
    };
  } catch {
    return {
      status: "error",
      message: "Failed to delete chapter",
    };
  }
}

export async function deleteLessonAction({
  chapterId,
  lessonId,
  courseId,
}: {
  chapterId: string;
  videoKey?: string | null;
  thumbnailKey?: string | null;
  lessonId: string;
  courseId: string;
}): Promise<ApiResponse> {
  try {
    await checkPermission(courseId);

    // TODO: Delete assets from storage if keys exist (using videoKey and thumbnailKey)

    await prisma.lesson.delete({
      where: {
        id: lessonId,
        chapterId: chapterId,
      },
    });

    revalidatePath(`/admin/courses/${courseId}/edit`);
    revalidatePath(`/dashboard/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Lesson deleted successfully",
    };
  } catch {
    return {
      status: "error",
      message: "Failed to delete lesson",
    };
  }
}
