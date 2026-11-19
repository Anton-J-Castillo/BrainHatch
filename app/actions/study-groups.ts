"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  createStudyGroup as originalCreateGroup,
  joinStudyGroup as originalJoinGroup,
} from "@/app/dashboard/social/actions";

export async function getExploreStudyGroups(query?: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currentUserId = session?.user?.id;

    const where: Record<string, unknown> = {
      isPublic: true,
    };

    if (query?.trim()) {
      where.OR = [
        { name: { contains: query.trim(), mode: "insensitive" } },
        { description: { contains: query.trim(), mode: "insensitive" } },
      ];
    }

    const groups = await prisma.studyGroup.findMany({
      where,
      include: {
        creator: {
          select: { id: true, name: true, image: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    return groups.map((g) => ({
      ...g,
      isMember: currentUserId
        ? g.members.some((m) => m.userId === currentUserId)
        : false,
    }));
  } catch (error) {
    console.error("[getExploreStudyGroups] Error:", error);
    return [];
  }
}

export async function getMyStudyGroups() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) return [];

  try {
    const memberships = await prisma.studyGroupMember.findMany({
      where: { userId: session.user.id },
      include: {
        studyGroup: {
          include: {
            creator: {
              select: { id: true, name: true, image: true },
            },
            members: {
              include: {
                user: {
                  select: { id: true, name: true, image: true },
                },
              },
            },
            _count: {
              select: { members: true },
            },
          },
        },
      },
      orderBy: {
        joinedAt: "desc",
      },
    });

    return memberships.map((m) => ({
      ...m.studyGroup,
      isMember: true,
    }));
  } catch (error) {
    console.error("[getMyStudyGroups] Error:", error);
    return [];
  }
}

export async function createNewStudyGroup(data: {
  name: string;
  description: string;
  isPublic?: boolean;
}) {
  const res = await originalCreateGroup(data);
  revalidatePath("/study-groups");
  revalidatePath("/");
  return res;
}

export async function joinGroup(groupId: string) {
  const res = await originalJoinGroup(groupId);
  revalidatePath("/study-groups");
  revalidatePath("/");
  return res;
}
