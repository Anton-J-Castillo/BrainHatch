// app/dashboard/_components/LessonItem.tsx

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, Play, FileQuestion, BookOpen } from "lucide-react"; // Add FileQuestion
import Link from "next/link";

interface iAppProps {
    lesson: {
        id: string;
        title: string;
        position: number;
        lessonNumber: string | null;
        description: string | null;
        type: string | null; // Add this
    };
    slug: string;
    lessonNumber: string | null;
    isActive?: boolean;
    completed: boolean;
}

export function LessonItem({ lesson, slug, lessonNumber, isActive, completed }: iAppProps) {
    const displayNumber = lessonNumber || lesson.position;
    const isQuiz = lesson.type === 'QUIZ';
    const isReading = lesson.type === 'READING';

    return (
        <Link 
            href={`/dashboard/${slug}/${lesson.id}`}
            className={buttonVariants({
                variant: completed ? 'secondary' : 'outline',
                className: cn(
                    'w-full p-2.5 h-auto justify-start transition-all',
                    completed && 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700 hover:bg-green-200 dark:hover:bg-green-900/50 text-green-800 dark:text-green-200',
                    isActive && !completed && 'bg-primary/10 dark:bg-primary/25 border-primary/50 hover:bg-primary/20 dark:hover:bg-primary/30 text-primary'
                )
            })}
        >   
            <div className="flex items-center gap-2.5 w-full min-w-0">
                <div className="shrink-0">
                    {completed ? (
                        <div className="size-5 rounded-full bg-green-600 dark:bg-green-500 flex items-center justify-center">
                            <Check className="size-3 text-white" />
                        </div>
                    ): (
                        <div className={cn(
                            'size-5 rounded-full border-2 bg-background flex justify-center items-center',
                            isActive ? 'border-primary bg-primary/10 dark:bg-primary/20' : 'border-muted-foreground/60'
                        )}>
                            {isQuiz ? (
                        <FileQuestion className={cn(
                                'size-2.5',
                                isActive ? 'text-primary' : 'text-muted-foreground'
                            )} />
                        ) : isReading ? (
                            <BookOpen className={cn(
                                'size-2.5',
                                isActive ? 'text-primary' : 'text-muted-foreground'
                            )} />
                        ) : (
                            <Play className={cn(
                                'size-2.5 fill-current',
                                isActive ? 'text-primary' : 'text-muted-foreground'
                            )} />
                        )}
                        </div>
                    )}
                </div>
                
                <div className="flex-1 text-left min-w-0">
                    <p className={cn(
                        'text-xs font-medium truncate',
                        completed ? 'text-green-800 dark:text-green-300' : isActive ? 'text-primary font-semibold' : 'text-foreground'
                    )}>
                        {displayNumber}. {lesson.title}
                        {isQuiz && <span className="ml-1 text-[10px] opacity-60">(Quiz)</span>}
                    </p>
                    {completed && (
                        <p className="text-[10px] text-green-700 dark:text-green-300 font-medium">Completed</p>
                    )}

                    {isActive && !completed && (
                        <p className="text-[10px] text-primary font-medium">Currently Watching</p>
                    )}
                </div>
            </div>
        </Link>
    )
}