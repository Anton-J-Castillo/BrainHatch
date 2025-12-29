import { getLessonForEdit } from "@/app/data/course/get-lesson-for-edit";
import { LessonForm } from "@/components/dashboard/courses/lessons/LessonForm";

type Params = Promise<{
  courseId: string;
  chapterId: string;
  lessonId: string;
}>;

export default async function LessonIdPage({ params }: { params: Params }) {
  const { chapterId, courseId, lessonId } = await params;
  const lesson = await getLessonForEdit(lessonId);

  return (
    <LessonForm
      data={lesson}
      chapterId={chapterId}
      courseId={courseId}
      redirectPath="/dashboard/courses"
    />
  );
}
