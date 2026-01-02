import "server-only";
import { prisma } from "@/lib/db";
import { requireAdmin } from "./require-admin";
import { notFound } from "next/navigation";

export async function adminGetLesson(id: string) {
  await requireAdmin();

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
      readingQuestions: true,
      rewardOverride: true,
      additionalVideos: {
        orderBy: {
          position: "asc",
        },
      },
      flashcardSets: true,
    },
  });

  if (!data) {
    return notFound();
  }

  return data;
}

export type AdminLessonType = Awaited<ReturnType<typeof adminGetLesson>>;
