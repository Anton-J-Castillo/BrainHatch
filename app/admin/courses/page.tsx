import { adminGetCourses } from "@/app/data/admin/admin-get-courses";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import {
  AdminCourseCard,
  AdminCourseCardSkeleton,
} from "./_components/AdminCourseCard";
import { EmptyState } from "@/components/general/EmptyState";
import { Suspense } from "react";

export default function CoursesPage() {
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your Courses</h1>

        <Link href="/admin/courses/create" className={buttonVariants()}>
          Create Course
        </Link>
      </div>

      <Suspense fallback={<AdminCourseCardSkeletonLayout />}>
        <RenderCourses />
      </Suspense>
    </>
  );
}

async function RenderCourses() {
  const data = await adminGetCourses();

  const adminCourses = data.filter((course) => course.type === "ORIGINAL");
  const communityCourses = data.filter((course) => course.type === "USER_MADE");

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-xl font-semibold mb-5">Admin Courses</h2>
        {adminCourses.length === 0 ? (
          <EmptyState
            href="/admin/courses/create"
            title="No admin courses found"
            description="Create a new course to get started"
            buttonText="Create Course"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-7">
            {adminCourses.map((course) => (
              <AdminCourseCard key={course.id} data={course} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-5">Community Courses</h2>
        {communityCourses.length === 0 ? (
          <div className="text-center py-10 border border-dashed rounded-lg bg-muted/50">
            <p className="text-muted-foreground text-sm">
              No community courses found yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-7">
            {communityCourses.map((course) => (
              <AdminCourseCard key={course.id} data={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AdminCourseCardSkeletonLayout() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-7">
      {Array.from({ length: 4 }).map((_, index) => (
        <AdminCourseCardSkeleton key={index} />
      ))}
    </div>
  );
}
