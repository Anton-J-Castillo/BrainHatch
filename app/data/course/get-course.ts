import "server-only";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Prisma } from "@/lib/generated/prisma";

export type CourseWithRelations = Prisma.CourseGetPayload<{
  select: {
    id: true;
    title: true;
    description: true;
    fileKey: true;
    price: true;
    duration: true;
    level: true;
    category: true;
    smallDescription: true;
    type: true;
    user: {
      select: {
        id: true;
        name: true;
        image: true;
      };
    };
    chapter: {
      select: {
        id: true;
        title: true;
        lessons: {
          select: {
            id: true;
            title: true;
            type: true;
            lessonNumber: true;
          };
          orderBy: {
            position: "asc";
          };
        };
      };
      orderBy: {
        position: "asc";
      };
    };
  };
}>;

export async function getIndividualCourse(
  slug: string
): Promise<CourseWithRelations> {
  const course = await prisma.course.findUnique({
    where: {
      slug: slug,
    },
    select: {
      id: true,
      title: true,
      description: true,
      fileKey: true,
      price: true,
      duration: true,
      level: true,
      category: true,
      smallDescription: true,
      type: true,
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      chapter: {
        select: {
          id: true,
          title: true,
          lessons: {
            select: {
              id: true,
              title: true,
              type: true,
              lessonNumber: true,
            },
            orderBy: {
              position: "asc",
            },
          },
        },
        orderBy: {
          position: "asc",
        },
      },
    },
  });

  if (!course) {
    return notFound();
  }

  return course;
}
