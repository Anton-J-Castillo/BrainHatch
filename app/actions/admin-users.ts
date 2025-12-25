"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function searchUsers(query: string) {
  if (!query || query.length < 2) return [];

  await requireAdmin();

  return await prisma.user.findMany({
    where: {
      OR: [
        { email: { contains: query, mode: "insensitive" } },
        { name: { contains: query, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      canCreateCourses: true,
      role: true,
    },
    take: 10,
  });
}

export async function toggleCreatorStatus(userId: string) {
  await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { canCreateCourses: true },
  });

  if (!user) throw new Error("User not found");

  const newStatus = !user.canCreateCourses;

  await prisma.user.update({
    where: { id: userId },
    data: {
      canCreateCourses: newStatus,
    },
  });

  revalidatePath("/admin/users");
  return { success: true, newStatus };
}
