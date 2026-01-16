import { prisma } from "./db";

/**
 * Checks if a user has completed all lessons in a course and updates enrollment.
 */
export async function checkCourseCompletion(userId: string, courseId: string) {
  try {
    // 1. Get total lessons in course
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        chapter: {
          include: {
            lessons: {
              select: { id: true },
            },
          },
        },
      },
    });

    if (!course) return;

    const totalLessons = course.chapter.reduce(
      (acc, chap) => acc + chap.lessons.length,
      0
    );

    // 2. Get completed lessons for this user in this course
    const lessonIds = course.chapter.flatMap((chap) =>
      chap.lessons.map((l) => l.id)
    );

    const completedLessonsCount = await prisma.lessonProgress.count({
      where: {
        userId,
        lessonId: { in: lessonIds },
        completed: true,
      },
    });

    if (completedLessonsCount === totalLessons) {
      // 3. Mark enrollment as complete if not already marked
      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
      });

      if (enrollment && !enrollment.completedAt) {
        await prisma.enrollment.update({
          where: {
            userId_courseId: { userId, courseId },
          },
          data: {
            completedAt: new Date(),
          },
        });
      }
    }
  } catch (error) {
    console.error("Error checking course completion:", error);
  }
}
