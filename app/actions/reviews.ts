"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addReview(data: {
  userId: string;
  courseId: string;
  rating: number;
  comment: string;
}) {
  try {
    // Check if user is enrolled
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: data.userId,
          courseId: data.courseId,
        },
      },
    });

    if (!enrollment) {
      return {
        success: false,
        error: "You must be enrolled to review this course.",
      };
    }

    // Check if user already reviewed
    const existingReview = await prisma.courseReview.findUnique({
      where: {
        userId_courseId: {
          userId: data.userId,
          courseId: data.courseId,
        },
      },
    });

    if (existingReview) {
      return {
        success: false,
        error: "You have already reviewed this course.",
      };
    }

    await prisma.courseReview.create({
      data: {
        userId: data.userId,
        courseId: data.courseId,
        rating: data.rating,
        comment: data.comment,
      },
    });

    revalidatePath(`/courses/${data.courseId}`); // Revalidate logic might need improvement to target slug
    return { success: true };
  } catch (error) {
    console.error("Failed to add review:", error);
    return { success: false, error: "Failed to submit review." };
  }
}

export async function updateReview(data: {
  reviewId: string;
  userId: string;
  rating: number;
  comment: string;
  courseId: string; // Needed for revalidation context if possible, or we fetch it
}) {
  try {
    const review = await prisma.courseReview.findUnique({
      where: { id: data.reviewId },
    });

    if (!review || review.userId !== data.userId) {
      return { success: false, error: "Not authorized to edit this review." };
    }

    await prisma.courseReview.update({
      where: { id: data.reviewId },
      data: {
        rating: data.rating,
        comment: data.comment,
      },
    });

    revalidatePath(`/courses`); // Broad revalidation for now
    return { success: true };
  } catch (error) {
    console.error("Failed to update review:", error);
    return { success: false, error: "Failed to update review." };
  }
}

export async function deleteReview(reviewId: string, userId: string) {
  try {
    const review = await prisma.courseReview.findUnique({
      where: { id: reviewId },
    });

    if (!review || review.userId !== userId) {
      return { success: false, error: "Not authorized to delete this review." };
    }

    await prisma.courseReview.delete({
      where: { id: reviewId },
    });

    revalidatePath(`/courses`);
    return { success: true };
  } catch (error) {
    console.error("Failed to delete review:", error);
    return { success: false, error: "Failed to delete review." };
  }
}

export async function getCourseReviews(courseId: string) {
  try {
    const reviews = await prisma.courseReview.findMany({
      where: { courseId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            equippedBorderUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return reviews;
  } catch (error) {
    console.error("Failed to get reviews:", error);
    return [];
  }
}
