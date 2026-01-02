"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma";
import { ApiResponse } from "@/lib/types";
import { lessonSchema, LessonSchemaType } from "@/lib/zodSchemas";

// Make sure your updateLesson action works
export async function updateLesson(
  values: LessonSchemaType,
  lessonId: string
): Promise<ApiResponse> {
  await requireAdmin();

  try {
    const result = lessonSchema.safeParse(values);

    if (!result.success) {
      console.error("Validation errors:", result.error); // Add logging
      return {
        status: "error",
        message: "Invalid DATA",
      };
    }

    const videos = result.data.videos || [];
    const primaryVideo = videos.length > 0 ? videos[0] : null;

    // Prepare data for Lesson update
    const lessonData: Prisma.LessonUpdateInput = {
      title: result.data.name,
      description: result.data.description,
      type: result.data.type,
      lessonNumber: result.data.lessonNumber || null,
      readingQuestions: result.data.readingQuestions, // result.data.readingQuestions is already an array from zod schema
      rewardOverride: result.data.rewardOverride ?? null,
    };

    if (result.data.type === "VIDEO") {
      if (primaryVideo) {
        lessonData.thumbnailKey = result.data.thumbnailKey; // Thumbnail is still shared or top-level? Assuming top-level for now
        lessonData.videoKey =
          primaryVideo.videoSource === "UPLOAD" ? primaryVideo.videoKey : null;
        lessonData.videoUrl =
          primaryVideo.videoSource === "YOUTUBE" ? primaryVideo.videoUrl : null;
        lessonData.videoSource = primaryVideo.videoSource;
      } else {
        // Fallback to top-level fields if videos array is empty (backward compatibility or empty state)
        lessonData.thumbnailKey = result.data.thumbnailKey;
        lessonData.videoKey =
          result.data.videoSource === "UPLOAD" ? result.data.videoKey : null;
        lessonData.videoUrl =
          result.data.videoSource === "YOUTUBE" ? result.data.videoUrl : null;
        lessonData.videoSource = result.data.videoSource;
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.lesson.update({
        where: { id: lessonId },
        data: lessonData,
      });

      if (result.data.type === "VIDEO" && videos.length > 1) {
        // Handle additional videos
        const additionalVideos = videos.slice(1);

        // Delete existing additional videos
        await tx.lessonVideo.deleteMany({
          where: { lessonId: lessonId },
        });

        // Create new additional videos
        if (additionalVideos.length > 0) {
          await tx.lessonVideo.createMany({
            data: additionalVideos.map((v, idx) => ({
              lessonId: lessonId,
              videoSource: v.videoSource,
              videoKey: v.videoSource === "UPLOAD" ? v.videoKey : null,
              videoUrl: v.videoSource === "YOUTUBE" ? v.videoUrl : null,
              position: idx,
            })),
          });
        }
      } else if (result.data.type === "VIDEO" && videos.length <= 1) {
        // If only 1 or 0 videos, ensure no additional videos exist (e.g. user deleted them)
        await tx.lessonVideo.deleteMany({
          where: { lessonId: lessonId },
        });
      }

      // Handle Flashcards
      if (result.data.flashcards && result.data.flashcards.length > 0) {
        await tx.flashcardSet.upsert({
          where: {
            lessonId_userId: {
              lessonId: lessonId,
              userId: null as unknown as string,
            },
          },
          update: {
            cards: result.data.flashcards,
          },
          create: {
            lessonId: lessonId,
            userId: null as unknown as string,
            cards: result.data.flashcards,
            isPublished: true,
          },
        });
      } else {
        // If no flashcards provided, we keep existing ones or delete?
        // Usually, if a creator removes all, we might want to delete the official set.
        await tx.flashcardSet.deleteMany({
          where: {
            lessonId: lessonId,
            userId: null as unknown as string,
          },
        });
      }
    });

    console.log("Lesson updated successfully"); // Add logging

    return {
      status: "success",
      message: "Lesson updated successfully",
    };
  } catch (error) {
    console.error("Update lesson error:", error); // Add logging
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
    type: "MULTIPLE_CHOICE" | "SELECT_ALL" | "LIST_IT" | "MATCHING" | "ORDER"; // Add type
    options: Array<{
      text: string;
      matchText?: string;
      isCorrect: boolean;
    }>;
  }>
): Promise<ApiResponse> {
  await requireAdmin();

  try {
    // Delete existing quiz and its questions
    await prisma.quiz.deleteMany({
      where: { lessonId },
    });

    // Create new quiz with questions
    await prisma.quiz.create({
      data: {
        lessonId,
        questions: {
          create: questions.map((q, index) => ({
            question: q.question,
            imageKey: q.imageKey,
            explanation: q.explanation,
            type: q.type, // Save type
            position: index,
            options: {
              create: q.options.map((opt, optIndex) => ({
                text: opt.text,
                matchText: opt.matchText, // Save matchText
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
  await requireAdmin();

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
