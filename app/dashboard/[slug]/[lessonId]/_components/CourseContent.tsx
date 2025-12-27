"use client";

import { LessonContentType } from "@/app/data/course/get-lesson-content";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tryCatch } from "@/hooks/try-catch";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { BookIcon, CheckCircle } from "lucide-react";
import { useTransition, useState } from "react";
import { markLessonComplete, unmarkLessonComplete } from "../actions";
import { toast } from "sonner";
import { useConfetti } from "@/hooks/use-confetti";
import { QuizTaker } from "./QuizTaker";

interface iAppProps {
  data: LessonContentType;
}

export function CourseContent({ data }: iAppProps) {
  const [pending, startTransition] = useTransition();
  const { triggerConfetti } = useConfetti();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);

  function VideoPlayer({
    thumbnailKey,
    videoKey,
  }: {
    thumbnailKey: string;
    videoKey: string;
  }) {
    const videoUrl = useConstructUrl(videoKey);
    const thumbnailUrl = useConstructUrl(thumbnailKey);

    if (!videoKey) {
      return (
        <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center">
          <BookIcon className="size-16 text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">
            This lesson does not have a video yet
          </p>
        </div>
      );
    }

    return (
      <div className="aspect-video bg-black rounded-lg relative overflow-hidden">
        <video
          className="w-full h-full object-cover"
          controls
          poster={thumbnailUrl}
        >
          <source src={videoUrl} type="video/mp4" />
          <source src={videoUrl} type="video/webm" />
          <source src={videoUrl} type="video/ogg" />
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  function onSubmit(score?: number) {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        markLessonComplete(data.id, data.Chapter.Course.slug, score)
      );

      if (error) {
        toast.error("An unexpected error occured. Please try again.");
        return;
      }

      if (result.status === "success") {
        toast.success(result.message);
        triggerConfetti();
      } else if (result.status === "error") {
        toast.error(result.message);
      }
    });
  }

  function handleUnmark() {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        unmarkLessonComplete(data.id, data.Chapter.Course.slug)
      );

      if (error) {
        toast.error("An unexpected error occured. Please try again.");
        return;
      }

      if (result.status === "success") {
        toast.success("Marked as incomplete");
      } else if (result.status === "error") {
        toast.error(result.message);
      }
    });
  }

  // Handle READING Type
  if (data.type === "READING") {
    return (
      <div className="flex flex-col bg-background">
        <div className="px-6 py-6 space-y-6">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {data.title}
          </h1>

          {data.description ? (
            <div className="prose prose-lg dark:prose-invert max-w-none w-full">
              <RenderDescription json={JSON.parse(data.description)} />
            </div>
          ) : (
            <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center">
              <BookIcon className="size-16 text-primary mx-auto mb-4" />
              <p className="text-lg font-semibold">No Content Yet</p>
              <p className="text-muted-foreground">
                The instructor hasn&apos;t added reading material yet
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-b">
          {data.lessonProgress.length > 0 ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="bg-green-500/10 text-green-500 hover:text-green-600 hover:bg-green-500/20 cursor-default"
                disabled
              >
                <CheckCircle className="size-4 mr-2 text-green-500" />
                Completed
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleUnmark}
                disabled={pending}
              >
                Mark as incomplete
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              onClick={() => onSubmit()}
              disabled={pending}
            >
              <CheckCircle className="size-4 mr-2 text-green-500" />
              Mark as Complete
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Handle Quiz Type
  if (data.type === "QUIZ") {
    return (
      <div className="flex flex-col bg-background">
        <div className="px-6 py-4 border-b">
          {data.lessonProgress.length > 0 ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="bg-green-500/10 text-green-500 hover:text-green-600 hover:bg-green-500/20 cursor-default"
                disabled
              >
                <CheckCircle className="size-4 mr-2 text-green-500" />
                Completed
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleUnmark}
                disabled={pending}
              >
                Mark as incomplete
              </Button>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">
              Complete the quiz to mark this lesson as done
            </div>
          )}
        </div>

        <div className="px-6 py-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
              {data.title}
            </h1>
            {data.description && (
              <RenderDescription json={JSON.parse(data.description)} />
            )}
          </div>

          {data.quiz && data.quiz.questions.length > 0 ? (
            <QuizTaker
              questions={data.quiz.questions}
              onComplete={onSubmit}
              onUncomplete={handleUnmark}
              isCompleted={data.lessonProgress.length > 0}
              initialScore={data.lessonProgress[0]?.score ?? undefined}
            />
          ) : (
            <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center">
              <BookIcon className="size-16 text-primary mx-auto mb-4" />
              <p className="text-lg font-semibold">Quiz Not Ready</p>
              <p className="text-muted-foreground">
                The instructor hasnt added questions yet
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  console.log("Rendering VIDEO view");

  // Original Video Lesson
  const allVideos = [
    {
      id: "primary",
      videoSource: data.videoSource,
      videoKey: data.videoKey,
      videoUrl: data.videoUrl,
      thumbnailKey: data.thumbnailKey,
      title: data.videoTitle || "Video 1",
    },
    ...(data.additionalVideos || []).map((v, i) => ({
      id: v.id,
      videoSource: v.videoSource as "UPLOAD" | "YOUTUBE",
      videoKey: v.videoKey,
      videoUrl: v.videoUrl,
      thumbnailKey: null,
      title: v.title || `Video ${i + 2}`,
    })),
  ].filter(
    (v) =>
      (v.videoSource === "UPLOAD" && v.videoKey) ||
      (v.videoSource === "YOUTUBE" && v.videoUrl)
  );

  const activeVideo = allVideos[activeVideoIndex];

  return (
    <div className="flex flex-col bg-background">
      <div className="px-6 pt-6 space-y-4">
        {allVideos.length > 0 ? (
          <div>
            {allVideos.length > 1 && (
              <div className="flex items-center justify-between mb-4">
                <Select
                  value={activeVideoIndex.toString()}
                  onValueChange={(value) =>
                    setActiveVideoIndex(parseInt(value))
                  }
                >
                  <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Select video" />
                  </SelectTrigger>
                  <SelectContent>
                    {allVideos.map((video, index) => (
                      <SelectItem key={video.id} value={index.toString()}>
                        {index + 1}. {video.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setActiveVideoIndex((prev) => Math.max(0, prev - 1))
                    }
                    disabled={activeVideoIndex === 0}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setActiveVideoIndex((prev) =>
                        Math.min(allVideos.length - 1, prev + 1)
                      )
                    }
                    disabled={activeVideoIndex === allVideos.length - 1}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}

            <div key={activeVideo.id} className="space-y-2">
              {activeVideo.videoSource === "YOUTUBE" && activeVideo.videoUrl ? (
                <div className="aspect-video bg-black rounded-lg relative overflow-hidden">
                  <iframe
                    src={`https://www.youtube.com/embed/${getYouTubeID(
                      activeVideo.videoUrl
                    )}`}
                    className="w-full h-full object-cover"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <VideoPlayer
                  thumbnailKey={activeVideo.thumbnailKey ?? ""}
                  videoKey={activeVideo.videoKey ?? ""}
                />
              )}
            </div>
          </div>
        ) : (
          <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center">
            <BookIcon className="size-16 text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">
              This lesson does not have a video yet
            </p>
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-b">
        {data.lessonProgress.length > 0 ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="bg-green-500/10 text-green-500 hover:text-green-600 hover:bg-green-500/20 cursor-default"
              disabled
            >
              <CheckCircle className="size-4 mr-2 text-green-500" />
              Completed
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleUnmark}
              disabled={pending}
              className="text-muted-foreground hover:text-foreground"
            >
              Mark as incomplete
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={() => onSubmit()}
            disabled={pending}
          >
            <CheckCircle className="size-4 mr-2 text-green-500" />
            Mark as Complete
          </Button>
        )}
      </div>

      <div className="px-6 py-6 space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {data.title}
        </h1>

        {data.description && (
          <RenderDescription json={JSON.parse(data.description)} />
        )}
      </div>
    </div>
  );
}

function getYouTubeID(url: string) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}
