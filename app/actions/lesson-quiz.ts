"use server";

import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma";
import { ApiResponse } from "@/lib/types";
import { lessonSchema, LessonSchemaType } from "@/lib/zodSchemas";
import { requireLessonManage } from "../data/auth/require-lesson-manage";
import { revalidatePath } from "next/cache";

export async function updateLesson(
  values: LessonSchemaType,
  lessonId: string
): Promise<ApiResponse> {
  await requireLessonManage(lessonId);

  try {
    const result = lessonSchema.safeParse(values);

    if (!result.success) {
      console.error("Validation errors:", result.error);
      return {
        status: "error",
        message: "Invalid DATA",
      };
    }

    const videos = result.data.videos || [];
    const primaryVideo = videos.length > 0 ? videos[0] : null;

    const lessonData: Prisma.LessonUpdateInput = {
      title: result.data.name,
      description: result.data.description,
      type: result.data.type,
      lessonNumber: result.data.lessonNumber || null,
    };

    if (result.data.type === "VIDEO") {
      if (primaryVideo) {
        lessonData.thumbnailKey = result.data.thumbnailKey;
        lessonData.videoKey =
          primaryVideo.videoSource === "UPLOAD" ? primaryVideo.videoKey : null;
        lessonData.videoUrl =
          primaryVideo.videoSource === "YOUTUBE" ? primaryVideo.videoUrl : null;
        lessonData.videoSource = primaryVideo.videoSource;
        lessonData.videoTitle = primaryVideo.title || null;
      } else {
        lessonData.thumbnailKey = result.data.thumbnailKey;
        lessonData.videoKey =
          result.data.videoSource === "UPLOAD" ? result.data.videoKey : null;
        lessonData.videoUrl =
          result.data.videoSource === "YOUTUBE" ? result.data.videoUrl : null;
        lessonData.videoSource = result.data.videoSource;
        lessonData.videoTitle = null;
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.lesson.update({
        where: { id: lessonId },
        data: lessonData,
      });

      if (result.data.type === "VIDEO" && videos.length > 1) {
        const additionalVideos = videos.slice(1);
        await tx.lessonVideo.deleteMany({
          where: { lessonId: lessonId },
        });

        if (additionalVideos.length > 0) {
          await tx.lessonVideo.createMany({
            data: additionalVideos.map((v, idx) => ({
              lessonId: lessonId,
              videoSource: v.videoSource,
              videoKey: v.videoSource === "UPLOAD" ? v.videoKey : null,
              videoUrl: v.videoSource === "YOUTUBE" ? v.videoUrl : null,
              position: idx,
              title: v.title || null,
            })),
          });
        }
      } else if (result.data.type === "VIDEO" && videos.length <= 1) {
        await tx.lessonVideo.deleteMany({
          where: { lessonId: lessonId },
        });
      }
    });

    revalidatePath(`/admin/courses/${result.data.courseId}`);
    revalidatePath(`/dashboard/courses/${result.data.courseId}/edit`);

    return {
      status: "success",
      message: "Lesson updated successfully",
    };
  } catch (error) {
    console.error("Update lesson error:", error);
    return {
      status: "error",
      message: "Failed to update lesson",
    };
  }
}

export async function saveQuiz(
  lessonId: string,
  questions: Array<{
    question: string;
    imageKey?: string;
    explanation?: string;
    type: "MULTIPLE_CHOICE" | "SELECT_ALL" | "LIST_IT" | "MATCHING" | "ORDER";
    options: Array<{
      text: string;
      matchText?: string;
      isCorrect: boolean;
    }>;
  }>
): Promise<ApiResponse> {
  await requireLessonManage(lessonId);

  try {
    await prisma.quiz.deleteMany({
      where: { lessonId },
    });

    await prisma.quiz.create({
      data: {
        lessonId,
        questions: {
          create: questions.map((q, index) => ({
            question: q.question,
            imageKey: q.imageKey,
            explanation: q.explanation,
            type: q.type,
            position: index,
            options: {
              create: q.options.map((opt, optIndex) => ({
                text: opt.text,
                matchText: opt.matchText,
                isCorrect: opt.isCorrect,
                position: optIndex,
              })),
            },
          })),
        },
      },
    });

    return {
      status: "success",
      message: "Quiz saved successfully",
    };
  } catch (error) {
    console.error("Save quiz error:", error);
    return {
      status: "error",
      message: "Failed to save quiz",
    };
  }
}

export async function getQuiz(lessonId: string) {
  // We should allow viewing quiz for management purposes if have manage permission
  await requireLessonManage(lessonId);

  const quiz = await prisma.quiz.findUnique({
    where: { lessonId },
    include: {
      questions: {
        orderBy: { position: "asc" },
        include: {
          options: {
            orderBy: { position: "asc" },
          },
        },
      },
    },
  });

  return quiz;
}
