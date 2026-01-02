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
import {
  BookIcon,
  CheckCircle,
  Sparkles,
  Activity,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  useTransition,
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
} from "react";
import {
  markLessonComplete,
  unmarkLessonComplete,
  saveVideoProgress,
} from "../actions";
import { toast } from "sonner";
import { useConfetti } from "@/hooks/use-confetti";
import { QuizTaker } from "./QuizTaker";
import { Bookmark, BookmarkCheck, MessageSquare } from "lucide-react";
import { toggleBookmark } from "../notes-actions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NotesSection } from "./NotesSection";
import { cn } from "@/lib/utils";
import { VideoPlayer } from "./VideoPlayer";
import { StudyToolsSidebar } from "./StudyToolsSidebar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { PomodoroProvider } from "./PomodoroContext";
import { Timer } from "lucide-react";

interface iAppProps {
  data: LessonContentType;
  comments?: React.ReactNode;
}

export function CourseContent({ data, comments }: iAppProps) {
  const [pending, startTransition] = useTransition();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line
    setIsMounted(true);
  }, []);
  const { triggerConfetti } = useConfetti();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(data.bookmarks.length > 0);
  const [showNotes, setShowNotes] = useState(false);
  const [showStudyTools, setShowStudyTools] = useState(false);

  const isQuiz = data.type === "QUIZ";

  // --- BRAIN POINTS LOGIC ---
  const isCompleted = data.lessonProgress[0]?.completed ?? false;
  const isOriginal = data.Chapter.Course.type === "ORIGINAL";

  // Reading tracking
  const [timeSpent, setTimeSpent] = useState(0);
  const [scrollPercentage, setScrollPercentage] = useState(0);
  const [readingAnswers, setReadingAnswers] = useState<string[]>([]);
  const [questionStatus, setQuestionStatus] = useState<
    Record<number, "correct" | "incorrect" | "none">
  >({});
  const contentRef = useRef<HTMLDivElement>(null);
  const desktopScrollRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);

  // Video tracking
  const [videoWatchedStatus, setVideoWatchedStatus] = useState<
    Record<string, boolean>
  >((data.lessonProgress[0]?.videoProgress as Record<string, boolean>) || {});

  const lastTimeRef = useRef(0);

  // const [currentVideoProgress, setCurrentVideoProgress] = useState(0); // 0-100 for current video
  const [showProgress, setShowProgress] = useState(false); // Collapsed by default
  const [stableVideoProgress, setStableVideoProgress] = useState(0);
  const [prevLessonId, setPrevLessonId] = useState(data.id);

  // Reset progress when changing lessons (render-phase reset to avoid cascading renders)
  if (data.id !== prevLessonId) {
    setPrevLessonId(data.id);
    setStableVideoProgress(0);
    // setCurrentVideoProgress(0);
  }

  // Calculate reading requirements
  const characterCount = useMemo(() => {
    if (!data.description) return 0;
    try {
      const doc = JSON.parse(data.description);
      type TiptapNode = { text?: string; content?: TiptapNode[] };
      const countChars = (node: TiptapNode): number => {
        let count = 0;
        if (node.text) count += node.text.replace(/\s/g, "").length;
        if (node.content) node.content.forEach((c) => (count += countChars(c)));
        return count;
      };
      return countChars(doc as TiptapNode);
    } catch {
      return 0;
    }
  }, [data.description]);

  const minTimeRequired = Math.max(
    10,
    Math.ceil((characterCount / 1200) * 1.4 * 60)
  ); // Minimum 10s

  // Reading Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (data.type === "READING" && !isCompleted) {
      interval = setInterval(() => {
        if (document.visibilityState === "visible") {
          setTimeSpent((s) => s + 1);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [data.type, isCompleted]);

  // Scroll Percentage Effect
  useEffect(() => {
    if (data.type !== "READING" || isCompleted) return;

    const handleScroll = (e: Event) => {
      const container = e.target as HTMLDivElement;
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollHeight > clientHeight) {
        const scrollPercent = (scrollTop / (scrollHeight - clientHeight)) * 100;
        setScrollPercentage((prev) => Math.max(prev, scrollPercent));
      } else if (scrollHeight > 0) {
        setScrollPercentage(100);
      }
    };

    const d = desktopScrollRef.current;
    const m = mobileScrollRef.current;

    d?.addEventListener("scroll", handleScroll);
    m?.addEventListener("scroll", handleScroll);

    // Initial check + Observe changes (like images loading)
    const observer = new ResizeObserver(() => {
      const dSafe = desktopScrollRef.current;
      const mSafe = mobileScrollRef.current;
      if (
        dSafe &&
        dSafe.scrollHeight > 0 &&
        dSafe.scrollHeight <= dSafe.clientHeight
      )
        setScrollPercentage(100);
      if (
        mSafe &&
        mSafe.scrollHeight > 0 &&
        mSafe.scrollHeight <= mSafe.clientHeight
      )
        setScrollPercentage(100);
    });

    if (d) observer.observe(d);
    if (m) observer.observe(m);

    return () => {
      d?.removeEventListener("scroll", handleScroll);
      m?.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [data.type, isCompleted]);

  const videoRef = useRef<HTMLVideoElement>(null);

  const handleCheckAnswer = useCallback(
    (idx: number) => {
      const questions =
        (data.readingQuestions as { question: string; answer: string }[]) || [];
      const q = questions[idx];
      if (!q) return;

      const userAns = readingAnswers[idx]?.trim().toLowerCase();
      const isCorrect = userAns === q.answer.trim().toLowerCase();

      setQuestionStatus((prev) => ({
        ...prev,
        [idx]: isCorrect ? "correct" : "incorrect",
      }));

      if (isCorrect) {
        toast.success("Correct!", { id: `q-${idx}` });
      } else {
        toast.error("Not quite! Try again.", { id: `q-${idx}` });
      }
    },
    [data.readingQuestions, readingAnswers]
  );

  const readingQuestionsUI = useMemo(() => {
    const questions =
      (data.readingQuestions as { question: string; answer: string }[]) || [];
    if (questions.length === 0) return null;

    return (
      <div className="mt-12 p-8 bg-muted/30 rounded-3xl border-2 border-dashed border-muted-foreground/20 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="space-y-2 text-left">
          <h3 className="text-2xl font-bold flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl">
              <BookIcon className="size-6 text-primary" />
            </div>
            Knowledge Check
          </h3>
          <p className="text-muted-foreground">
            Quick check to ensure you&apos;ve captured the key points!
          </p>
        </div>

        <div className="space-y-8 text-left">
          {questions.map((q, idx) => (
            <div
              key={idx}
              className={cn(
                "space-y-4 p-6 bg-background/50 rounded-2xl border transition-all hover:shadow-md",
                questionStatus[idx] === "correct"
                  ? "border-green-500/30 bg-green-500/5 shadow-sm shadow-green-500/5"
                  : questionStatus[idx] === "incorrect"
                  ? "border-red-500/30 bg-red-500/5"
                  : "border-border/50 shadow-sm"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <Label className="text-lg font-semibold leading-relaxed block flex-1">
                  {idx + 1}. {q.question}
                </Label>
                {questionStatus[idx] === "correct" && (
                  <CheckCircle2 className="size-6 text-green-500 shrink-0" />
                )}
                {questionStatus[idx] === "incorrect" && (
                  <XCircle className="size-6 text-red-500 shrink-0" />
                )}
              </div>
              <div className="flex gap-3">
                <Input
                  placeholder="Type your answer here..."
                  className={cn(
                    "h-12 bg-background border-2 focus-visible:ring-primary/20",
                    questionStatus[idx] === "correct" && "border-green-500/50"
                  )}
                  value={readingAnswers[idx] || ""}
                  onChange={(e) => {
                    const newAnswers = [...readingAnswers];
                    newAnswers[idx] = e.target.value;
                    setReadingAnswers(newAnswers);
                    // Reset status when user types
                    if (questionStatus[idx] !== "none") {
                      setQuestionStatus((prev) => ({
                        ...prev,
                        [idx]: "none",
                      }));
                    }
                  }}
                  disabled={isCompleted || questionStatus[idx] === "correct"}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCheckAnswer(idx);
                  }}
                />
                <Button
                  type="button"
                  variant={
                    questionStatus[idx] === "correct" ? "outline" : "default"
                  }
                  className={cn(
                    "h-12 px-6",
                    questionStatus[idx] === "correct" &&
                      "text-green-500 border-green-500/50 hover:bg-green-500/5"
                  )}
                  onClick={() => handleCheckAnswer(idx)}
                  disabled={
                    isCompleted ||
                    questionStatus[idx] === "correct" ||
                    !readingAnswers[idx]?.trim()
                  }
                >
                  {questionStatus[idx] === "correct"
                    ? "✓ Done"
                    : "Check Answer"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }, [
    data.readingQuestions,
    readingAnswers,
    isCompleted,
    questionStatus,
    handleCheckAnswer,
  ]);

  useEffect(() => {
    lastTimeRef.current = 0;
  }, [activeVideoIndex]);

  const allVideos = useMemo(() => {
    return [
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
  }, [
    data.videoSource,
    data.videoKey,
    data.videoUrl,
    data.thumbnailKey,
    data.videoTitle,
    data.additionalVideos,
  ]);

  // Sync state with data when it changes (e.g. after unmarking complete)
  useEffect(() => {
    setVideoWatchedStatus(
      (data.lessonProgress[0]?.videoProgress as Record<string, boolean>) || {}
    );
    const progRecord =
      (data.lessonProgress[0]?.videoProgress as Record<string, boolean>) || {};
    const totalVideos = allVideos.length;
    if (totalVideos > 0) {
      const completedCount = allVideos.filter((v) => progRecord[v.id]).length;
      const rawOverall = Math.floor((completedCount / totalVideos) * 100);
      setStableVideoProgress(rawOverall);
    } else {
      setStableVideoProgress(0);
    }
  }, [data.lessonProgress, allVideos]);

  const activeVideo = allVideos[activeVideoIndex];

  // Completion Requirements Check
  const canMarkComplete = useMemo(() => {
    if (data.type === "READING") {
      const questions =
        (data.readingQuestions as { question: string; answer: string }[]) || [];
      const allCorrect =
        questions.length === 0 ||
        questions.every((q: { answer: string }, idx: number) => {
          return (
            readingAnswers[idx]?.trim().toLowerCase() ===
            q.answer.trim().toLowerCase()
          );
        });

      return (
        scrollPercentage >= 95 && timeSpent >= minTimeRequired && allCorrect
      );
    }
    if (data.type === "VIDEO") {
      const totalVideos = allVideos.length;
      if (totalVideos === 0) return true;
      return allVideos.every((v) => videoWatchedStatus[v.id]);
    }
    return true; // Quiz is handled by QuizTaker
  }, [
    data.type,
    timeSpent,
    minTimeRequired,
    scrollPercentage,
    readingAnswers,
    data.readingQuestions,
    allVideos,
    videoWatchedStatus,
  ]);

  // Handle stable progress updates in callbacks instead of mirroring effect
  // to avoid cascading renders flagged by lint.

  const onTimeUpdate = useCallback(
    (time: number, duration?: number) => {
      // Round current time to match Note timestamps or 1 decimal for smoothness
      setCurrentTime(time);

      // Update current video progress percentage using passed duration
      if (activeVideo && duration && duration > 0) {
        const progress = Math.floor((time / duration) * 100);
        const currentProgress = Math.min(100, progress);
        const totalVideos = allVideos.length;

        if (totalVideos > 0) {
          const completedCount = allVideos.filter(
            (v) => videoWatchedStatus[v.id]
          ).length;

          let rawOverall = 0;
          if (activeVideo && !videoWatchedStatus[activeVideo.id]) {
            rawOverall = Math.floor(
              ((completedCount + currentProgress / 100) / totalVideos) * 100
            );
          } else {
            rawOverall = Math.floor((completedCount / totalVideos) * 100);
          }

          if (rawOverall > 0) {
            setStableVideoProgress((p) => Math.max(p, rawOverall));
          }
        }
      }
    },
    [activeVideo, allVideos, videoWatchedStatus]
  );

  const handleVideoEnded = useCallback(() => {
    if (!activeVideo) return;

    const updated = {
      ...videoWatchedStatus,
      [activeVideo.id]: true,
    };

    setVideoWatchedStatus(updated);

    // Calculate and update stable overall progress immediately
    const totalVideos = allVideos.length;
    if (totalVideos > 0) {
      const completedCount = allVideos.filter((v) => updated[v.id]).length;
      const rawOverall = Math.floor((completedCount / totalVideos) * 100);
      setStableVideoProgress((p) => Math.max(p, rawOverall));
    }

    // Auto-save progress after state update (not during)
    saveVideoProgress(data.id, updated).catch(console.error);

    toast.success(`Watched ${activeVideo.title}`);
  }, [activeVideo, allVideos, data.id, videoWatchedStatus]);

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

  function onSubmit(score?: number) {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        markLessonComplete(
          data.id,
          data.Chapter.Course.slug,
          score,
          videoWatchedStatus,
          readingAnswers
        )
      );

      if (error) {
        toast.error("An unexpected error occured. Please try again.");
        return;
      }

      if (result.status === "success") {
        // Success message handled by NotificationBell via SSE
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
          onClick={() => {
            setShowNotes(!showNotes);
            setShowStudyTools(false);
          }}
          disabled={isQuiz}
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
          onClick={() => {
            setShowStudyTools(!showStudyTools);
            setShowNotes(false);
          }}
          disabled={isQuiz}
          className={cn(
            "hidden lg:flex transition-colors",
            showStudyTools
              ? "text-primary bg-primary/10"
              : "text-muted-foreground"
          )}
          title={showStudyTools ? "Hide Study Tools" : "Show Study Tools"}
        >
          <Sparkles className="size-6" />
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

        {isCompleted ? (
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
          <div className="flex items-center gap-4">
            {(data.type === "READING" || data.type === "VIDEO") &&
              isOriginal && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowProgress(!showProgress)}
                  className="h-9 w-9"
                  title={showProgress ? "Hide Progress" : "Show Progress"}
                >
                  <Activity
                    className={cn(
                      "size-4 transition-all duration-300",
                      showProgress
                        ? "text-primary scale-110"
                        : "text-muted-foreground"
                    )}
                  />
                </Button>
              )}
            {showProgress && isOriginal && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-6 text-[10px] sm:text-xs font-bold text-muted-foreground mt-3 sm:mt-0 flex-1 sm:flex-none bg-muted/20 sm:bg-transparent p-2 sm:p-0 rounded-lg border border-border/50 sm:border-none">
                {data.type === "READING" && (
                  <>
                    <div className="flex flex-col gap-1 w-full sm:w-24">
                      <div className="flex justify-between items-center whitespace-nowrap px-1">
                        <span className="uppercase tracking-tighter opacity-60">
                          Time
                        </span>
                        <span
                          className={cn(
                            "font-mono",
                            timeSpent >= minTimeRequired && "text-green-500"
                          )}
                        >
                          {Math.min(
                            100,
                            Math.floor((timeSpent / minTimeRequired) * 100)
                          )}
                          %
                        </span>
                      </div>
                      <Progress
                        value={Math.min(
                          100,
                          Math.floor((timeSpent / minTimeRequired) * 100)
                        )}
                        className="h-1 sm:h-1.5"
                        indicatorClassName={cn(
                          timeSpent >= minTimeRequired ? "bg-green-500" : ""
                        )}
                      />
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-border/50" />
                    <div className="flex flex-col gap-1 w-full sm:w-24">
                      <div className="flex justify-between items-center whitespace-nowrap px-1">
                        <span className="uppercase tracking-tighter opacity-60">
                          Scroll
                        </span>
                        <span
                          className={cn(
                            "font-mono",
                            scrollPercentage >= 95 && "text-green-500"
                          )}
                        >
                          {Math.min(
                            100,
                            Math.floor((scrollPercentage / 95) * 100)
                          )}
                          %
                        </span>
                      </div>
                      <Progress
                        value={Math.min(
                          100,
                          Math.floor((scrollPercentage / 95) * 100)
                        )}
                        className="h-1 sm:h-1.5"
                        indicatorClassName={cn(
                          scrollPercentage >= 95 ? "bg-green-500" : ""
                        )}
                      />
                    </div>
                  </>
                )}
                {data.type === "VIDEO" && (
                  <div className="flex flex-col gap-1 w-full sm:w-32">
                    <div className="flex justify-between items-center whitespace-nowrap px-1">
                      <span className="uppercase tracking-tighter opacity-60">
                        Video Progress
                      </span>
                      <span
                        className={cn(
                          "font-mono",
                          stableVideoProgress >= 100 && "text-green-500"
                        )}
                      >
                        {stableVideoProgress}%
                      </span>
                    </div>
                    <Progress
                      value={stableVideoProgress}
                      className="h-1 sm:h-1.5"
                      indicatorClassName={cn(
                        stableVideoProgress >= 100 ? "bg-green-500" : ""
                      )}
                    />
                  </div>
                )}
              </div>
            )}
            <Button
              variant="default"
              onClick={() => onSubmit()}
              disabled={pending || (isOriginal && !canMarkComplete)}
              className={cn(
                "h-9 transition-all duration-300",
                canMarkComplete && !pending
                  ? "bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20"
                  : ""
              )}
            >
              <CheckCircle className="size-4 mr-2" />
              {isOriginal && !canMarkComplete
                ? "Complete Requirements"
                : "Mark as Complete"}
            </Button>
          </div>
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
    <div className="flex flex-col h-full overflow-x-hidden bg-background">
      <PomodoroProvider>
        {header}

        <div className="flex-1 flex overflow-hidden">
          {/* Main Lesson Area */}
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Mobile Video Area (Sticky/Fixed) */}
            {data.type === "VIDEO" && allVideos.length > 0 && (
              <div className="lg:hidden shrink-0 border-b bg-background z-20 w-full overflow-hidden">
                <div className="p-6 bg-muted/20">
                  <div className="max-w-4xl mx-auto shadow-lg rounded-lg overflow-hidden ring-1 ring-border">
                    <VideoPlayer
                      thumbnailKey={activeVideo.thumbnailKey ?? ""}
                      videoKey={activeVideo.videoKey ?? ""}
                      videoUrl={activeVideo.videoUrl ?? ""}
                      videoSource={
                        activeVideo.videoSource as "UPLOAD" | "YOUTUBE"
                      }
                      title={activeVideo.title}
                      onTimeUpdate={onTimeUpdate}
                      onEnded={handleVideoEnded}
                      videoRef={videoRef}
                      lastTimeRef={lastTimeRef}
                      isCompleted={isCompleted}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto w-full scrollbar-hide">
              <div className="lg:hidden h-full flex flex-col">
                {isMounted ? (
                  <Tabs defaultValue="content" className="flex flex-col flex-1">
                    <TabsList className="w-full grid grid-cols-3 h-auto p-1 rounded-none border-b shrink-0 bg-background">
                      <TabsTrigger
                        value="content"
                        className="flex flex-col gap-1 py-2 data-[state=active]:bg-primary/5 rounded-md"
                      >
                        <BookIcon className="size-4" />
                        <span className="text-[10px] font-medium">Lesson</span>
                      </TabsTrigger>
                      {!isQuiz ? (
                        <>
                          <TabsTrigger
                            value="notes"
                            className="flex flex-col gap-1 py-2 data-[state=active]:bg-primary/5 rounded-md relative"
                          >
                            <div className="relative">
                              <MessageSquare className="size-4" />
                              <span className="absolute -top-1.5 -right-2 text-[9px] bg-primary text-primary-foreground px-1 py-0.5 rounded-full min-w-[14px] flex items-center justify-center font-bold">
                                {data.notes.length}
                              </span>
                            </div>
                            <span className="text-[10px] font-medium">
                              Notes
                            </span>
                          </TabsTrigger>
                          <TabsTrigger
                            value="study-tools"
                            className="flex flex-col gap-1 py-2 data-[state=active]:bg-primary/5 rounded-md"
                          >
                            <Timer className="size-4" />
                            <span className="text-[10px] font-medium">
                              Tools
                            </span>
                          </TabsTrigger>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-col items-center justify-center opacity-30 cursor-not-allowed grayscale">
                            <MessageSquare className="size-4" />
                            <span className="text-[10px] font-medium">
                              Notes
                            </span>
                          </div>
                          <div className="flex flex-col items-center justify-center opacity-30 cursor-not-allowed grayscale">
                            <Timer className="size-4" />
                            <span className="text-[10px] font-medium">
                              Tools
                            </span>
                          </div>
                        </>
                      )}
                    </TabsList>

                    <TabsContent
                      value="content"
                      className="flex-1 m-0 p-0 overflow-hidden"
                    >
                      <div
                        ref={mobileScrollRef}
                        className="h-full overflow-y-auto w-full p-6 scrollbar-hide"
                      >
                        <div className="max-w-4xl mx-auto space-y-6">
                          {data.type === "READING" && (
                            <>
                              <div className="prose dark:prose-invert max-w-none">
                                {data.description ? (
                                  <RenderDescription
                                    json={JSON.parse(data.description)}
                                  />
                                ) : (
                                  <p>No content available.</p>
                                )}
                              </div>
                              {readingQuestionsUI}
                            </>
                          )}
                          {data.type === "QUIZ" && data.quiz && (
                            <QuizTaker
                              questions={data.quiz.questions}
                              onComplete={onSubmit}
                              onUncomplete={handleUnmark}
                              isCompleted={data.lessonProgress.length > 0}
                              initialScore={(() => {
                                const score = data.lessonProgress[0]?.score;
                                if (score == null) return undefined;
                                const qCount = data.quiz?.questions.length || 0;
                                return Math.round((score / 100) * qCount);
                              })()}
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
                                      <SelectItem
                                        key={v.id}
                                        value={i.toString()}
                                      >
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
                      </div>
                    </TabsContent>

                    <TabsContent
                      value="notes"
                      className="flex-1 m-0 overflow-hidden"
                    >
                      {notesPanel}
                    </TabsContent>

                    <TabsContent
                      value="study-tools"
                      className="flex-1 m-0 overflow-hidden"
                    >
                      <StudyToolsSidebar
                        onClose={() => {}}
                        flashcardSets={data.flashcardSets}
                        lessonId={data.id}
                      />
                    </TabsContent>
                  </Tabs>
                ) : null}
              </div>

              {/* Desktop Content View (LG+) */}
              <div
                ref={desktopScrollRef}
                className="hidden lg:block p-8 h-full custom-scrollbar overflow-y-auto"
              >
                <div
                  className={cn(
                    "max-w-5xl pb-20 transition-all duration-300",
                    showNotes || showStudyTools
                      ? "mx-auto"
                      : "ml-0 lg:ml-8 xl:ml-12"
                  )}
                >
                  {data.type === "VIDEO" ? (
                    <div className="space-y-8">
                      {allVideos.length > 0 ? (
                        <div key={activeVideo.id} className="space-y-8">
                          <div className="shadow-2xl rounded-2xl overflow-hidden ring-1 ring-border">
                            <VideoPlayer
                              thumbnailKey={activeVideo.thumbnailKey ?? ""}
                              videoKey={activeVideo.videoKey ?? ""}
                              videoUrl={activeVideo.videoUrl ?? ""}
                              videoSource={
                                activeVideo.videoSource as "UPLOAD" | "YOUTUBE"
                              }
                              title={activeVideo.title}
                              onTimeUpdate={onTimeUpdate}
                              onEnded={handleVideoEnded}
                              videoRef={videoRef}
                              lastTimeRef={lastTimeRef}
                              isCompleted={isCompleted}
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <h2 className="text-2xl font-bold">
                                {activeVideo.title}
                              </h2>
                              <p className="text-muted-foreground text-sm">
                                Video {activeVideoIndex + 1} of{" "}
                                {allVideos.length}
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
                        showNotes || showStudyTools ? "mx-auto" : "ml-0"
                      )}
                    >
                      <QuizTaker
                        questions={data.quiz.questions}
                        onComplete={onSubmit}
                        onUncomplete={handleUnmark}
                        isCompleted={data.lessonProgress.length > 0}
                        initialScore={(() => {
                          const score = data.lessonProgress[0]?.score;
                          if (score == null) return undefined;
                          const qCount = data.quiz?.questions.length || 0;
                          return Math.round((score / 100) * qCount);
                        })()}
                      />
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "max-w-4xl prose dark:prose-invert prose-lg transition-all duration-300",
                        showNotes || showStudyTools ? "mx-auto" : "ml-0"
                      )}
                    >
                      {data.description ? (
                        <div ref={contentRef} className="pb-24">
                          <RenderDescription
                            json={JSON.parse(data.description)}
                          />
                          {readingQuestionsUI}
                        </div>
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
          {showNotes && !isQuiz && (
            <aside className="hidden lg:flex w-[400px] border-l shrink-0 flex-col overflow-hidden bg-background">
              {notesPanel}
            </aside>
          )}

          {showStudyTools && !isQuiz && (
            <aside className="hidden lg:flex w-[400px] border-l shrink-0 flex-col overflow-hidden bg-background">
              <StudyToolsSidebar
                onClose={() => setShowStudyTools(false)}
                flashcardSets={data.flashcardSets}
                lessonId={data.id}
              />
            </aside>
          )}
        </div>
      </PomodoroProvider>
    </div>
  );

  return mainContent;
}
