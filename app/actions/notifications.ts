"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  notificationEmitter,
  NOTIFICATION_EVENT,
  GLOBAL_NOTIFICATION_EVENT,
  type NotificationEvent,
} from "@/lib/events";

export async function emitNotification(notification: NotificationEvent) {
  console.log(
    "[emitNotification] Emitting to",
    notification.userId,
    notification.type
  );
  notificationEmitter.emit(NOTIFICATION_EVENT, notification);
}

export async function getNotifications(userId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.id !== userId) {
    throw new Error("Unauthorized");
  }

  const notifications = await prisma.notification.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return notifications;
}

export async function markNotificationAsRead(notificationId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const notification = await prisma.notification.findUnique({
    where: {
      id: notificationId,
    },
  });

  if (!notification || notification.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  await prisma.notification.update({
    where: {
      id: notificationId,
    },
    data: {
      read: true,
    },
  });

  revalidatePath("/dashboard"); // Or wherever the bell is visible
}

export async function markAllNotificationsAsRead(userId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.id !== userId) {
    throw new Error("Unauthorized");
  }

  await prisma.notification.updateMany({
    where: {
      userId,
      read: false,
    },
    data: {
      read: true,
    },
  });

  revalidatePath("/dashboard");
}

export async function deleteNotification(notificationId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const notification = await prisma.notification.findUnique({
    where: {
      id: notificationId,
    },
  });

  if (!notification || notification.userId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  await prisma.notification.delete({
    where: {
      id: notificationId,
    },
  });

  revalidatePath("/dashboard");
}

export async function createGlobalNotification(message: string, title: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    throw new Error("Unauthorized");
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
    },
  });

  // Create notifications in batches to avoid overwhelming the DB
  const batchSize = 100;
  for (let i = 0; i < users.length; i += batchSize) {
    const batch = users.slice(i, i + batchSize);
    const notificationsData = batch.map((user) => ({
      id: `temp-${Date.now()}-${user.id}`,
      userId: user.id,
      type: "GLOBAL_ANNOUNCEMENT" as const,
      title,
      message,
      read: false,
      createdAt: new Date(),
    }));

    await prisma.notification.createMany({
      data: notificationsData,
    });
  }

  // Emit a single broadcast event for real-time update
  notificationEmitter.emit(GLOBAL_NOTIFICATION_EVENT, {
    id: `global-${Date.now()}`,
    type: "GLOBAL_ANNOUNCEMENT",
    title,
    message,
    read: false,
    createdAt: new Date(),
  });

  revalidatePath("/dashboard");
}
