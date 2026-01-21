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
      tutorProfile: {
        select: {
          id: true,
        },
      },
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
  revalidatePath("/admin/actions");
  return { success: true, newStatus };
}

export async function toggleTutorStatus(userId: string) {
  await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      tutorProfile: {
        select: { id: true },
      },
    },
  });

  if (!user) throw new Error("User not found");

  const hasTutorProfile = !!user.tutorProfile;
  const newStatus = !hasTutorProfile;

  if (hasTutorProfile) {
    // Remove tutor profile
    await prisma.tutorProfile.delete({
      where: { userId },
    });
  } else {
    // Create tutor profile
    await prisma.tutorProfile.create({
      data: {
        userId,
        bio: "New tutor",
        hourlyRate: 0,
        subjects: [],
      },
    });
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin/actions");
  return { success: true, newStatus };
}

export async function getAllPets() {
  await requireAdmin();

  const pets = await prisma.shopItem.findMany({
    where: {
      type: "PET",
    },
    select: {
      id: true,
      name: true,
      imageUrl: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return { pets };
}

export async function givePetToUser(userId: string, petId: string) {
  await requireAdmin();

  // Verify user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return { error: "User not found" };
  }

  // Verify pet exists
  const pet = await prisma.shopItem.findUnique({
    where: { id: petId },
  });

  if (!pet || pet.type !== "PET") {
    return { error: "Invalid pet" };
  }

  // Add pet to user's inventory
  await prisma.userInventory.create({
    data: {
      userId,
      itemId: petId,
    },
  });

  revalidatePath("/admin/actions");
  return { success: true };
}
