import { getCourseSidebarData } from "@/app/data/course/get-course-sidebar-data";
import { redirect } from "next/navigation";

interface iAppProps {
  params: Promise<{ slug: string }>;
}

export default async function CourseSlugRoute({ params }: iAppProps) {
  const { slug } = await params;

  const course = await getCourseSidebarData(slug);

  // Find the first lesson that is not completed
  let lessonToRedirect = null;

  for (const chapter of course.course.chapter) {
    for (const lesson of chapter.lessons) {
      const isCompleted = lesson.lessonProgress[0]?.completed;
      if (!isCompleted) {
        lessonToRedirect = lesson;
        break;
      }
    }
    if (lessonToRedirect) break;
  }

  // fallback to first lesson if all completed or none found
  if (!lessonToRedirect) {
    lessonToRedirect = course.course.chapter[0]?.lessons[0];
  }

  if (lessonToRedirect) {
    redirect(`/dashboard/${slug}/${lessonToRedirect.id}`);
  }
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <h2 className="text-2xl font-bold mb-2">No lessons available</h2>
      <p className="text-muted-foreground">
        This course does not have any lessons yet!
      </p>
    </div>
  );
}
