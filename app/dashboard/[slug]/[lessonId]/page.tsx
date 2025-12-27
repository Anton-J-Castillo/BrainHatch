import { getLessonContent } from "@/app/data/course/get-lesson-content";
import { CourseContent } from "./_components/CourseContent";
import { getComments } from "./actions";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Suspense } from "react";
import { LessonSkeleton } from "../../_components/LessonSkeleton";
import { CommentSection } from "./_components/Comment-Section";

type Params = Promise<{ lessonId: string }>;

export default async function LessonContentPage({
  params,
}: {
  params: Params;
}) {
  const { lessonId } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="flex flex-col min-h-full">
      {/* Lesson Content */}
      <Suspense fallback={<LessonSkeleton />}>
        <LessonContentLoader lessonId={lessonId} />
      </Suspense>

      {/* Comments Section */}
      {session && (
        <div className="px-6 pb-6">
          <div className="border-t pt-8 mt-8">
            <Suspense
              fallback={
                <div className="text-muted-foreground">Loading comments...</div>
              }
            >
              <CommentsLoader lessonId={lessonId} userId={session.user.id} />
            </Suspense>
          </div>
        </div>
      )}
    </div>
  );
}

async function LessonContentLoader({ lessonId }: { lessonId: string }) {
  const data = await getLessonContent(lessonId);
  return <CourseContent data={data} />;
}

async function CommentsLoader({
  lessonId,
  userId,
}: {
  lessonId: string;
  userId: string;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const comments = await getComments(lessonId, userId);
  const lesson = await getLessonContent(lessonId);
  const isAdmin = session?.user.role === "admin";
  const isCreator = lesson.Chapter.Course.userId === userId;

  return (
    <CommentSection
      lessonId={lessonId}
      comments={comments}
      currentUserId={userId}
      isAdmin={isAdmin}
      isCreator={isCreator}
    />
  );
}
