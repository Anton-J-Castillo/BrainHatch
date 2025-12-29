import "server-only";
import { requireCreator } from "@/app/data/auth/require-creator";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";

export async function getCourseDetails(id: string) {
  const session = await requireCreator();

  console.log("getCourseDetails called with ID:", id); // Debug log

  const data = await prisma.course.findUnique({
    where: {
      id: id,
    },
    include: {
      // Changed to include to match Prisma type better if needed, but select is fine
      chapter: {
        orderBy: {
          position: "asc",
        },
        include: {
          lessons: {
            orderBy: {
              position: "asc",
            },
          },
        },
      },
    },
  });

  if (!data) {
    return notFound();
  }

  // Permission check
  if (session.user.role !== "admin" && data.userId !== session.user.id) {
    return redirect("/dashboard");
  }

  return data;
}
