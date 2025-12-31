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
import { Bookmark, BookmarkCheck, MessageSquare } from "lucide-react";
import { toggleBookmark } from "../notes-actions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NotesSection } from "./NotesSection";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface iAppProps {
  data: LessonContentType;
  comments?: React.ReactNode;
}

export function CourseContent({ data, comments }: iAppProps) {
  const [pending, startTransition] = useTransition();
  const { triggerConfetti } = useConfetti();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isBookmarked, setIsBookmarked] = useState(data.bookmarks.length > 0);
  const [showNotes, setShowNotes] = useState(false);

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

  const handleToggleBookmark = async () => {
    startTransition(async () => {
      const res = await toggleBookmark(data.id);
      if (res.status === "success") {
        setIsBookmarked(!isBookmarked);
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      videoRef.current.play();
    }
  };

  const onTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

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
          ref={videoRef}
          className="w-full h-full object-cover"
          controls
          poster={thumbnailUrl}
          onTimeUpdate={onTimeUpdate}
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

  const header = (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between px-4 py-4 lg:px-6 lg:py-6 border-b bg-background sticky top-0 z-10 transition-all duration-300">
      <div className="flex-1 min-w-0">
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground truncate">
          {data.title}
        </h1>
      </div>
      <div className="flex items-center gap-3 mt-4 lg:mt-0 lg:ml-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowNotes(!showNotes)}
          className={cn(
            "hidden lg:flex transition-colors",
            showNotes ? "text-primary bg-primary/10" : "text-muted-foreground"
          )}
          title={showNotes ? "Hide Notes" : "Show Notes"}
        >
          <MessageSquare className="size-6" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={handleToggleBookmark}
          disabled={pending}
          title={isBookmarked ? "Remove Bookmark" : "Add Bookmark"}
        >
          {isBookmarked ? (
            <BookmarkCheck className="size-6 text-primary fill-primary" />
          ) : (
            <Bookmark className="size-6 text-muted-foreground" />
          )}
        </Button>

        {data.lessonProgress.length > 0 ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="bg-green-500/10 text-green-500 hover:text-green-600 hover:bg-green-500/20 cursor-default h-9"
              disabled
            >
              <CheckCircle className="size-4 mr-2" />
              Completed
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleUnmark}
              disabled={pending}
              className="h-9"
            >
              Mark as incomplete
            </Button>
          </div>
        ) : data.type !== "QUIZ" ? (
          <Button
            variant="outline"
            onClick={() => onSubmit()}
            disabled={pending}
            className="h-9"
          >
            <CheckCircle className="size-4 mr-2 text-green-500" />
            Mark as Complete
          </Button>
        ) : null}
      </div>
    </div>
  );

  const notesPanel = (
    <div className="flex flex-col h-full overflow-hidden bg-muted/5">
      <div className="p-4 border-b flex items-center justify-between bg-background shrink-0">
        <h2 className="font-bold flex items-center gap-2">
          <MessageSquare className="size-5 text-primary" />
          My Notes
        </h2>
        <div className="text-xs text-muted-foreground font-medium bg-muted px-2 py-1 rounded">
          {data.notes.length} Total
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <NotesSection
          lessonId={data.id}
          initialNotes={data.notes}
          currentTime={currentTime}
          onSeek={handleSeek}
        />
      </div>
    </div>
  );

  const mainContent = (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {header}

      <div className="flex-1 flex overflow-hidden">
        {/* Main Lesson Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Mobile Video Area (Sticky/Fixed) */}
          {data.type === "VIDEO" && allVideos.length > 0 && (
            <div className="lg:hidden shrink-0 border-b bg-background z-20">
              <div className="p-4 bg-muted/20">
                {activeVideo.videoSource === "YOUTUBE" &&
                activeVideo.videoUrl ? (
                  <div className="aspect-video bg-black rounded-lg relative overflow-hidden shadow-lg">
                    <iframe
                      src={`https://www.youtube.com/embed/${getYouTubeID(
                        activeVideo.videoUrl
                      )}`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="shadow-lg rounded-lg overflow-hidden ring-1 ring-border">
                    <VideoPlayer
                      thumbnailKey={activeVideo.thumbnailKey ?? ""}
                      videoKey={activeVideo.videoKey ?? ""}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto w-full scrollbar-hide">
            <div className="lg:hidden h-full flex flex-col">
              <Tabs defaultValue="content" className="flex flex-col flex-1">
                <TabsList className="w-full grid grid-cols-2 rounded-none border-b shrink-0 bg-background">
                  <TabsTrigger value="content" className="rounded-none">
                    Lesson
                  </TabsTrigger>
                  <TabsTrigger
                    value="notes"
                    className="rounded-none flex items-center gap-2"
                  >
                    Notes
                    <span className="text-[10px] bg-primary text-primary-foreground px-1.5 rounded-full">
                      {data.notes.length}
                    </span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="content"
                  className="flex-1 p-6 m-0 overflow-y-auto w-full"
                >
                  <div className="max-w-4xl mx-auto space-y-6">
                    {data.type === "READING" && (
                      <div className="prose dark:prose-invert max-w-none">
                        {data.description ? (
                          <RenderDescription
                            json={JSON.parse(data.description)}
                          />
                        ) : (
                          <p>No content available.</p>
                        )}
                      </div>
                    )}
                    {data.type === "QUIZ" && data.quiz && (
                      <QuizTaker
                        questions={data.quiz.questions}
                        onComplete={onSubmit}
                        onUncomplete={handleUnmark}
                        isCompleted={data.lessonProgress.length > 0}
                        initialScore={
                          data.lessonProgress[0]?.score ?? undefined
                        }
                      />
                    )}
                    {data.type === "VIDEO" && (
                      <div className="space-y-6">
                        {allVideos.length > 1 && (
                          <Select
                            value={activeVideoIndex.toString()}
                            onValueChange={(v) =>
                              setActiveVideoIndex(parseInt(v))
                            }
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select Video" />
                            </SelectTrigger>
                            <SelectContent>
                              {allVideos.map((v, i) => (
                                <SelectItem key={v.id} value={i.toString()}>
                                  {i + 1}. {v.title}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        <div className="bg-muted/30 p-6 rounded-xl border">
                          <h3 className="text-xl font-bold mb-3">
                            About this lesson
                          </h3>
                          {data.description && (
                            <RenderDescription
                              json={JSON.parse(data.description)}
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {comments && (
                      <div className="mt-8 pt-8 border-t">{comments}</div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent
                  value="notes"
                  className="flex-1 m-0 overflow-hidden"
                >
                  {notesPanel}
                </TabsContent>
              </Tabs>
            </div>

            {/* Desktop Content View (LG+) */}
            <div className="hidden lg:block p-8 h-full custom-scrollbar overflow-y-auto">
              <div
                className={cn(
                  "max-w-5xl pb-20 transition-all duration-300",
                  showNotes ? "mx-auto" : "ml-0 lg:ml-8 xl:ml-12"
                )}
              >
                {data.type === "VIDEO" ? (
                  <div className="space-y-8">
                    {allVideos.length > 0 ? (
                      <div key={activeVideo.id} className="space-y-8">
                        {activeVideo.videoSource === "YOUTUBE" &&
                        activeVideo.videoUrl ? (
                          <div className="aspect-video bg-black rounded-2xl relative overflow-hidden shadow-2xl">
                            <iframe
                              src={`https://www.youtube.com/embed/${getYouTubeID(
                                activeVideo.videoUrl
                              )}`}
                              className="w-full h-full"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="shadow-2xl rounded-2xl overflow-hidden ring-1 ring-border">
                            <VideoPlayer
                              thumbnailKey={activeVideo.thumbnailKey ?? ""}
                              videoKey={activeVideo.videoKey ?? ""}
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <h2 className="text-2xl font-bold">
                              {activeVideo.title}
                            </h2>
                            <p className="text-muted-foreground text-sm">
                              Video {activeVideoIndex + 1} of {allVideos.length}
                            </p>
                          </div>
                          {allVideos.length > 1 && (
                            <Select
                              value={activeVideoIndex.toString()}
                              onValueChange={(v) =>
                                setActiveVideoIndex(parseInt(v))
                              }
                            >
                              <SelectTrigger className="w-[250px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {allVideos.map((v, i) => (
                                  <SelectItem key={v.id} value={i.toString()}>
                                    {i + 1}. {v.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </div>

                        <div className="bg-muted/30 p-8 rounded-2xl border border-border/50 backdrop-blur-sm">
                          <h3 className="text-xl font-bold mb-4">
                            Description
                          </h3>
                          {data.description && (
                            <RenderDescription
                              json={JSON.parse(data.description)}
                            />
                          )}
                        </div>
                      </div>
                    ) : (
                      <p>No video available.</p>
                    )}
                  </div>
                ) : data.type === "QUIZ" && data.quiz ? (
                  <div
                    className={cn(
                      "max-w-4xl transition-all duration-300",
                      showNotes ? "mx-auto" : "ml-0"
                    )}
                  >
                    <QuizTaker
                      questions={data.quiz.questions}
                      onComplete={onSubmit}
                      onUncomplete={handleUnmark}
                      isCompleted={data.lessonProgress.length > 0}
                      initialScore={data.lessonProgress[0]?.score ?? undefined}
                    />
                  </div>
                ) : (
                  <div
                    className={cn(
                      "max-w-4xl prose dark:prose-invert prose-lg transition-all duration-300",
                      showNotes ? "mx-auto" : "ml-0"
                    )}
                  >
                    {data.description ? (
                      <RenderDescription json={JSON.parse(data.description)} />
                    ) : (
                      <p>No content available.</p>
                    )}
                  </div>
                )}

                {comments && (
                  <div className="mt-12 pt-12 border-t">{comments}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Side Panel (LG+) */}
        {showNotes && (
          <aside className="hidden lg:flex w-[400px] border-l shrink-0 flex-col overflow-hidden bg-background">
            {notesPanel}
          </aside>
        )}
      </div>
    </div>
  );

  return mainContent;
}

function getYouTubeID(url: string) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}
