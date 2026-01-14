"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function addSiteReview(data: {
  rating: number;
  comment: string;
  occupation?: string;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to leave a review.",
    };
  }

  try {
    // Check if user already reviewed
    const existingReview = await prisma.siteReview.findFirst({
      where: { userId: session.user.id },
    });

    if (existingReview) {
      return { success: false, error: "You have already left a review." };
    }

    await prisma.siteReview.create({
      data: {
        userId: session.user.id,
        rating: data.rating,
        comment: data.comment,
        occupation: data.occupation,
      },
    });

    revalidatePath("/");
    revalidatePath("/reviews");
    return { success: true };
  } catch (error) {
    console.error("Failed to add site review:", error);
    return { success: false, error: "Failed to submit review." };
  }
}

export async function getLatestSiteReviews(limit: number = 3) {
  try {
    const reviews = await prisma.siteReview.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            image: true,
            displayUsername: true,
          },
        },
      },
    });
    return reviews;
  } catch (error) {
    console.error("Failed to fetch latest reviews:", error);
    return [];
  }
}

export async function getAllSiteReviews() {
  try {
    const reviews = await prisma.siteReview.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            image: true,
            displayUsername: true,
          },
        },
      },
    });
    return reviews;
  } catch (error) {
    console.error("Failed to fetch all reviews:", error);
    return [];
  }
}

export async function getSiteReviewStats() {
  try {
    const total = await prisma.siteReview.count();
    if (total === 0) return null;

    const stats = await prisma.siteReview.groupBy({
      by: ["rating"],
      _count: {
        rating: true,
      },
    });

    const breakdown = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let totalRating = 0;
    stats.forEach((s) => {
      breakdown[s.rating as keyof typeof breakdown] = s._count.rating;
      totalRating += s.rating * s._count.rating;
    });

    return {
      total,
      average: (totalRating / total).toFixed(1),
      breakdown,
    };
  } catch (error) {
    console.error("Failed to fetch review stats:", error);
    return null;
  }
}
