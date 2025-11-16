"use client";

import type { CourseSidebarDataType } from "@/app/data/course/types";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { ChevronDown, Play } from "lucide-react";
import { LessonItem } from "./LessonItem";
import { usePathname } from "next/navigation";
import { useCourseProgress } from "@/hooks/use-course-progress";
import { cn } from "@/lib/utils";

interface iAppProps {
    course: CourseSidebarDataType['course'];
}

export function CourseSidebar({ course }: iAppProps) {
    const pathName = usePathname();
    const currentLessonId = pathName.split("/").pop();

    const { completedLessons, totalLessons, progressPercentage } = useCourseProgress({ courseData: course });

    const firstIncompleteChapterIndex = course.chapter.findIndex(chapter =>
        !chapter.lessons.every(
            (lesson) => lesson.lessonProgress.find(p => p.lessonId === lesson.id)?.completed
        )
    );
    const defaultOpenIndex = firstIncompleteChapterIndex !== -1 ? firstIncompleteChapterIndex : 0;


    return (
        <div className="flex flex-col h-full">
            <div className="pb-4 border-b border-border">
                <div className="flex items-center gap-3 mb-3">
                    <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Play className="size-5 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                        <h1 className="font-semibold text-base leading-tight truncate">{course.title}</h1>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{course.category}</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{completedLessons}/{totalLessons} Lessons</span>
                    </div>
                    <Progress value={progressPercentage} className="h-1.5" />
                    <p className="text-xs text-muted-foreground">{progressPercentage}% completed</p>
                </div>
            </div>

            <div className="py-4 space-y-3">
                {course.chapter.map((chapter, index) => {
                    const allLessonsComplete = chapter.lessons.every(
                        (lesson) => lesson.lessonProgress.find(p => p.lessonId === lesson.id)?.completed
                    );

                    return (
                        <Collapsible key={chapter.id} defaultOpen={index === defaultOpenIndex}>
                            <CollapsibleTrigger asChild>
                                <Button
                                    variant = {allLessonsComplete ? "default" : "outline"}
                                    className={cn(
                                        "w-full p-3 h-auto flex items-center gap-2",
                                        allLessonsComplete && "bg-green-700 border-green-500 hover:bg-green-800"
                                    )}
                                >
                                    <div className="shrink-0">
                                        <ChevronDown className="size-4 text-primary" />
                                    </div>
                                    <div className="flex-1 text-left min-w-0">
                                        <p className="font-semibold text-sm truncate text-foreground flex items-center justify-between">
                                            <span>{chapter.position}: {chapter.title}</span>
                                            {allLessonsComplete && (
                                                <span className="text-green-600 font-bold ml-2">COMPLETE!</span>
                                            )}
                                        </p>

                                        <p className="text-[11px] text-muted-foreground font-medium truncate">
                                            {chapter.lessons.length} lessons
                                        </p>
                                    </div>
                                </Button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="mt-3 pl-6 border-l-2 space-y-3">
                                {chapter.lessons.map((lesson) => (
                                    <LessonItem
                                        key={lesson.id}
                                        lesson={lesson}
                                        slug={course.slug}
                                        lessonNumber={lesson.lessonNumber}
                                        isActive={currentLessonId === lesson.id}
                                        completed={lesson.lessonProgress.find(
                                            (progress) => progress.lessonId === lesson.id
                                        )?.completed || false}
                                    />
                                ))}
                            </CollapsibleContent>
                        </Collapsible>
                    );
                })}
            </div>
        </div>
    );
}
