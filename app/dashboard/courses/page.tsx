import { prisma } from "@/lib/db";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { CreatorCourseCard } from "./_components/CreatorCourseCard";
import { EmptyState } from "@/components/general/EmptyState";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CreatorApplicationForm } from "./_components/CreatorApplicationForm";

export default async function CreateCoursesPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect("/login");
  }

  // Redirect admins to admin dashboard
  if (session.user.role === "admin") {
    return redirect("/admin/courses");
  }

  // Check if user has creator permissions
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      canCreateCourses: true,
      creatorApplication: {
        select: { status: true },
      },
    },
  });

  if (!user?.canCreateCourses) {
    // If they have an application, pass its status
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const status = (user?.creatorApplication?.status as any) || null;
    return <CreatorApplicationForm status={status} />;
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
        <h1 className="text-2xl font-bold">Create Courses</h1>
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
