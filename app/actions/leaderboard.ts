"use server";

import { prisma } from "@/lib/db";

export interface LeaderboardUser {
  id: string;
  name: string;
  image: string | null;
  level: number;
  usernameEffect?: string | null;
  score: number;
  formattedScore: string;
}

export type LeaderboardType = "messages" | "resources" | "time" | "forums";

export async function getLeaderboard(type: LeaderboardType): Promise<LeaderboardUser[]> {
  try {
    if (type === "messages") {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          usernameEffect: true,
          _count: {
            select: { messages: true },
          },
        },
        orderBy: {
          messages: {
            _count: "desc",
          },
        },
        take: 25,
      });

      return users.map((u) => ({
        id: u.id,
        name: u.name || "BrainHatch Member",
        image: u.image,
        level: u.level || 1,
        usernameEffect: u.usernameEffect,
        score: u._count.messages,
        formattedScore: `${u._count.messages} ${u._count.messages === 1 ? "msg" : "msgs"}`,
      }));
    }

    if (type === "resources") {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          usernameEffect: true,
          _count: {
            select: {
              threads: true,
              notes: true,
              flashcardSets: true,
            },
          },
        },
        orderBy: {
          threads: {
            _count: "desc",
          },
        },
        take: 25,
      });

      return users.map((u) => {
        const count =
          (u._count.threads || 0) +
          (u._count.notes || 0) +
          (u._count.flashcardSets || 0);
        return {
          id: u.id,
          name: u.name || "BrainHatch Member",
          image: u.image,
          level: u.level || 1,
          usernameEffect: u.usernameEffect,
          score: count,
          formattedScore: `${count} ${count === 1 ? "resource" : "resources"}`,
        };
      });
    }

    if (type === "time") {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          usernameEffect: true,
          timeSpent: true,
        },
        orderBy: {
          timeSpent: "desc",
        },
        take: 25,
      });

      return users.map((u) => {
        const seconds = u.timeSpent || 0;
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const formatted =
          hrs > 0 ? `${hrs}h ${mins}m` : mins > 0 ? `${mins}m` : `${seconds}s`;

        return {
          id: u.id,
          name: u.name || "BrainHatch Member",
          image: u.image,
          level: u.level || 1,
          usernameEffect: u.usernameEffect,
          score: seconds,
          formattedScore: formatted,
        };
      });
    }

    if (type === "forums") {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          usernameEffect: true,
          _count: {
            select: { threads: true },
          },
        },
        orderBy: {
          threads: {
            _count: "desc",
          },
        },
        take: 25,
      });

      return users.map((u) => ({
        id: u.id,
        name: u.name || "BrainHatch Member",
        image: u.image,
        level: u.level || 1,
        usernameEffect: u.usernameEffect,
        score: u._count.threads,
        formattedScore: `${u._count.threads} ${u._count.threads === 1 ? "post" : "posts"}`,
      }));
    }

    return [];
  } catch (error) {
    console.error("[getLeaderboard] Error:", error);
    if (type === "forums") {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          usernameEffect: true,
          _count: {
            select: { threads: true },
          },
        },
        orderBy: {
          threads: {
            _count: "desc",
          },
        },
        take: 25,
      });

      return users.map((u) => ({
        id: u.id,
        name: u.name || "BrainHatch Member",
        image: u.image,
        level: u.level || 1,
        usernameEffect: u.usernameEffect,
        score: u._count.threads,
        formattedScore: `${u._count.threads} ${u._count.threads === 1 ? "post" : "posts"}`,
      }));
    }

    return [];
  }
}
