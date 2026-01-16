import { getLessonContent } from "@/app/data/course/get-lesson-content";
import { CourseContent } from "./_components/CourseContent";
import { getComments } from "./actions";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Suspense } from "react";
import { LessonSkeleton } from "../../_components/LessonSkeleton";
import { CommentSection } from "./_components/Comment-Section";
import { CourseHeartbeat } from "@/components/gamification/CourseHeartbeat";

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

  // Map comments to fix type compatibility (null -> undefined for badgeConfig)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapComment = (comment: any): any => ({
    ...comment,
    user: {
      ...comment.user,
      equippedBadges:
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        comment.user.equippedBadges?.map((badge: any) => ({
          ...badge,
          badgeConfig: badge.badgeConfig ?? undefined,
        })) ?? [],
    },
    replies: comment.replies?.map(mapComment) ?? [],
  });

  const mappedComments = comments.map(mapComment);

  return (
    <>
      <CourseHeartbeat courseId={data.Chapter.Course.id} />
      <CourseContent
        data={data}
        comments={
          session ? (
            <CommentSection
              lessonId={lessonId}
              comments={mappedComments}
              currentUserId={session.user.id}
              isAdmin={isAdmin}
              isCreator={isCreator}
            />
          ) : null
        }
      />
    </>
  );
}
