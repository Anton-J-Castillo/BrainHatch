import { getLessonContent } from "../../../../../data/course/get-lesson-content";
import { prisma } from "@/lib/db";
import { requireUser } from "../../../../../data/user/require-user";
import { DiscoverGallery } from "./_components/DiscoverGallery";
import { ArrowLeft, Globe } from "lucide-react";
import Link from "next/link";

export default async function FlashcardsDiscoverPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const user = await requireUser();
  const lesson = await getLessonContent(lessonId);

  // Fetch all published flashcard sets for this lesson
  const discoverableSets = await prisma.flashcardSet.findMany({
    where: {
      lessonId,
      isPublished: true,
      NOT: {
        userId: user.id,
      },
    },
    include: {
      user: {
        select: {
          name: true,
          image: true,
        },
      },
      _count: {
        select: {
          favorites: true,
        },
      },
      favorites: {
        where: {
          userId: user.id,
        },
      },
    },
    orderBy: {
      favorites: {
        _count: "desc",
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 min-h-screen">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            href={`/dashboard/${slug}/${lessonId}`}
            className="hover:text-primary transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="size-3" />
            Back to Lesson
          </Link>
          <span>/</span>
          <span className="font-medium text-foreground">
            Flashcard Discovery
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">
              Community Flashcards
            </h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Globe className="size-4" />
              Discover and favorite cards created by fellow students for
              <span className="font-semibold text-foreground italic px-1">
                &quot;{lesson.title}&quot;
              </span>
            </p>
          </div>
        </div>
      </div>

      <DiscoverGallery
        sets={JSON.parse(JSON.stringify(discoverableSets))}
        lessonId={lessonId}
        userId={user.id}
      />
    </div>
  );
}
