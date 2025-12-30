"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { emitNotification } from "@/app/actions/notifications";

export async function getCreators() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return [];
  }

  try {
    const creators = await prisma.user.findMany({
      where: {
        canCreateCourses: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        canCreateCourses: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return creators;
  } catch (error) {
    console.error("Failed to fetch creators:", error);
    return [];
  }
}

export async function removeCreator(userId: string, reason: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return {
      success: false,
      error: "Unauthorized",
    };
  }

  if (!reason.trim()) {
    return {
      success: false,
      error: "Reason is required",
    };
  }

  try {
    // Update user to remove creator status
    await prisma.user.update({
      where: { id: userId },
      data: { canCreateCourses: false },
    });

    // Send notification to user
    const notificationData = {
      userId: userId,
      type: "GLOBAL_ANNOUNCEMENT" as const,
      title: "Creator Status Removed",
      message: `Your creator status has been removed. Reason: ${reason}`,
      link: "/dashboard/courses",
      read: false,
      id: `temp-${Date.now()}-${userId}`,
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

    revalidatePath("/admin/manage-users");
    return {
      success: true,
      message: "Creator removed successfully",
    };
  } catch (error) {
    console.error("Failed to remove creator:", error);
    return {
      success: false,
      error: "Failed to remove creator",
    };
  }
}
