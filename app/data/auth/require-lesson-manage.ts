import "server-only";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { cache } from "react";

export const requireLessonManage = cache(async (lessonId: string) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect("/login");
  }

  if (session.user.role === "admin") {
    return session;
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      Chapter: {
        select: {
          Course: {
            select: {
              userId: true,
            },
          },
        },
      },
    },
  });

  if (!lesson || lesson.Chapter.Course.userId !== session.user.id) {
    return redirect("/dashboard");
  }

  return session;
});
