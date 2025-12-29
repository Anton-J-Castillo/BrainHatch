import "server-only";
import { prisma } from "@/lib/db";
import { requireCreator } from "../auth/require-creator";
import { notFound, redirect } from "next/navigation";

export async function getLessonForEdit(id: string) {
  const session = await requireCreator();

  const data = await prisma.lesson.findUnique({
    where: {
      id: id,
    },
    select: {
      title: true,
      videoKey: true,
      thumbnailKey: true,
      description: true,
      id: true,
      position: true,
      lessonNumber: true,
      type: true,
      videoUrl: true,
      videoSource: true,
      videoTitle: true,
      Chapter: {
        select: {
          courseId: true,
          Course: {
            select: {
              userId: true,
            },
          },
        },
      },
      additionalVideos: {
        orderBy: {
          position: "asc",
        },
      },
    },
  });

  if (!data) {
    return notFound();
  }

  // Permission check: Admin or Course Owner
  if (
    session.user.role !== "admin" &&
    data.Chapter.Course.userId !== session.user.id
  ) {
    return redirect("/dashboard");
  }

  return data;
}

export type LessonEditType = Awaited<ReturnType<typeof getLessonForEdit>>;
