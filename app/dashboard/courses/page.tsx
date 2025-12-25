import { prisma } from "@/lib/db";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { CreatorCourseCard } from "./_components/CreatorCourseCard";
import { EmptyState } from "@/components/general/EmptyState";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CreatorApplication } from "@/components/dashboard/courses/CreatorApplication";

export default async function MyCoursesPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect("/login");
  }

  // Admin always has access, but let's check explicit permission or role
  if (session.user.role !== "admin") {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { canCreateCourses: true },
    });

    if (!user?.canCreateCourses) {
      return <CreatorApplication />;
    }
  }

  const courses = await prisma.course.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Courses</h1>
        <Link href="/dashboard/courses/create" className={buttonVariants()}>
          Create Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          href="/dashboard/courses/create"
          title="No courses found"
          description="You haven't created any courses yet."
          buttonText="Create Course"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {courses.map((course) => (
            <CreatorCourseCard key={course.id} data={course} />
          ))}
        </div>
      )}
    </>
  );
}
