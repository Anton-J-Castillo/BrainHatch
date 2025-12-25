import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/general/EmptyState";
import Image from "next/image";
import Link from "next/link";
import { useConstructUrl } from "@/hooks/use-construct-url";

export const metadata = {
  title: "My Courses | BrainHatch",
  description: "View your enrolled courses",
};

export default async function MyCoursesPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect("/login");
  }

  // Get courses user is enrolled in
  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      Course: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const courses = enrollments.map((enrollment) => enrollment.Course);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Courses</h1>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          href="/courses"
          title="No enrolled courses"
          description="You haven't enrolled in any courses yet."
          buttonText="Browse Courses"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {courses.map((course) => (
            <EnrolledCourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </>
  );
}

function EnrolledCourseCard({
  course,
}: {
  course: {
    id: string;
    title: string;
    slug: string;
    fileKey: string;
    smallDescription: string;
  };
}) {
  const thumbnailUrl = useConstructUrl(course.fileKey);

  return (
    <Card className="group overflow-hidden">
      <Link href={`/courses/${course.slug}`}>
        <Image
          src={thumbnailUrl}
          alt={course.title}
          width={600}
          height={400}
          className="w-full aspect-video object-cover"
        />
      </Link>
      <CardContent className="p-4">
        <Link
          href={`/courses/${course.slug}`}
          className="font-medium text-lg line-clamp-2 hover:underline group-hover:text-primary transition-colors"
        >
          {course.title}
        </Link>
        <p className="line-clamp-2 text-sm text-muted-foreground leading-tight mt-2">
          {course.smallDescription}
        </p>
      </CardContent>
    </Card>
  );
}
