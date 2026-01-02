"use server";

import { requireUser } from "@/app/data/user/require-user";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { revalidatePath } from "next/cache";

export async function savePersonalFlashcards(
  lessonId: string,
  cards: Array<{ question: string; answer: string }>
): Promise<ApiResponse> {
  const user = await requireUser();

  try {
    await prisma.flashcardSet.upsert({
      where: {
        lessonId_userId: {
          lessonId,
          userId: user.id,
        },
      },
      update: {
        cards,
      },
      create: {
        lessonId,
        userId: user.id,
        cards,
        isPublished: false,
      },
    });

    revalidatePath(`/dashboard/[slug]/${lessonId}`, "layout");
    return {
      status: "success",
      message: "Flashcards saved successfully",
    };
  } catch (error) {
    console.error("Save flashcards error:", error);
    return {
      status: "error",
      message: "Failed to save flashcards",
    };
  }
}

export async function togglePublishFlashcards(
  lessonId: string,
  publish: boolean
): Promise<ApiResponse> {
  const user = await requireUser();

  try {
    await prisma.flashcardSet.update({
      where: {
        lessonId_userId: {
          lessonId,
          userId: user.id,
        },
      },
      data: {
        isPublished: publish,
      },
    });

    revalidatePath(`/dashboard/[slug]/${lessonId}`, "layout");
    return {
      status: "success",
      message: publish ? "Flashcards published!" : "Flashcards unpublished",
    };
  } catch (error) {
    console.error("Publish flashcards error:", error);
    return {
      status: "error",
      message: "Failed to update publish status",
    };
  }
}

export async function toggleFavoriteFlashcardSet(
  setId: string,
  lessonId: string
): Promise<ApiResponse> {
  const user = await requireUser();

  try {
    const existing = await prisma.flashcardFavorite.findUnique({
      where: {
        userId_flashcardSetId: {
          userId: user.id,
          flashcardSetId: setId,
        },
      },
    });

    if (existing) {
      await prisma.flashcardFavorite.delete({
        where: { id: existing.id },
      });
    } else {
      await prisma.flashcardFavorite.create({
        data: {
          userId: user.id,
          flashcardSetId: setId,
        },
      });
    }

    revalidatePath(`/dashboard/[slug]/${lessonId}`, "layout");
    return {
      status: "success",
      message: existing ? "Removed from favorites" : "Added to favorites",
    };
  } catch (error) {
    console.error("Favorite toggle error:", error);
    return {
      status: "error",
      message: "Failed to update favorite status",
    };
  }
}
