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
    <div className="flex flex-col h-full bg-background overflow-hidden">
      <Suspense fallback={<LessonSkeleton />}>
        <LessonContentLoader lessonId={lessonId} session={session} />
      </Suspense>
    </div>
  );
}

async function LessonContentLoader({
  lessonId,
  session,
}: {
  lessonId: string;
  session: { user: { id: string; role?: string | null } } | null;
}) {
  const data = await getLessonContent(lessonId);
  const comments = session ? await getComments(lessonId, session.user.id) : [];
  const isAdmin = session?.user.role === "admin";
  const isCreator = session
    ? data.Chapter.Course.userId === session.user.id
    : false;

  return (
    <CourseContent
      data={data}
      comments={
        session ? (
          <CommentSection
            lessonId={lessonId}
            comments={comments}
            currentUserId={session.user.id}
            isAdmin={isAdmin}
            isCreator={isCreator}
          />
        ) : null
      }
    />
  );
}
