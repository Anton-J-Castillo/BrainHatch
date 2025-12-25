import {
  getAllCourses,
  getCourseFilterData,
} from "@/app/data/course/get-all-courses";
import {
  PublicCourseCard,
  PublicCourseCardSkeleton,
} from "../_components/PublicCourseCard";
import { Suspense } from "react";
import { CourseFilters } from "./_components/CourseFilters";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    query?: string;
    types?: string;
  }>;
}

export default async function PublicCoursesRoute({ searchParams }: PageProps) {
  const params = await searchParams;
  const { categories, maxPrice } = await getCourseFilterData();

  return (
    <div className="mt-5">
      <div className="flex flex-col space-y-2 mb-10">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Explore Courses
        </h1>
        <p className="text-muted-foreground">
          Discover our wide range of courses designed to help you achieve your
          learning goals.
        </p>
      </div>

      <CourseFilters categories={categories} maxPrice={maxPrice} />

      <Suspense fallback={<LoadingSkeletonLayout />}>
        <RenderCourses params={params} />
      </Suspense>
    </div>
  );
}

async function RenderCourses({
  params,
}: {
  params: Awaited<PageProps["searchParams"]>;
}) {
  const courses = await getAllCourses({
    category: params.category,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    sort: params.sort,
    query: params.query,
    types: params.types ? params.types.split(",") : undefined,
  });

  if (courses.length === 0) {
    return (
      <div className="text-center py-20">
        <h3 className="text-lg font-semibold">No courses found</h3>
        <p className="text-muted-foreground">Try adjusting your filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <PublicCourseCard key={course.id} data={course} />
      ))}
    </div>
  );
}

function LoadingSkeletonLayout() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 9 }).map((_, index) => (
        <PublicCourseCardSkeleton key={index} />
      ))}
    </div>
  );
}
