"use client";

import { LessonEditType } from "@/app/data/course/get-lesson-for-edit";
import { Uploader } from "@/components/file-uploader/Uploader";
import { RichTextEditor } from "@/components/rich-text-editor/Editor";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tryCatch } from "@/hooks/try-catch";
import { lessonSchema, LessonSchemaType } from "@/lib/zodSchemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Trash, Plus } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { updateLesson, saveQuiz } from "@/app/actions/lesson-quiz";
import { toast } from "sonner";
import {
  QuizBuilder,
  QuizQuestion,
} from "@/components/dashboard/courses/lessons/QuizBuilder";

interface iAppProps {
  data: LessonEditType;
  chapterId: string;
  courseId: string;
  redirectPath?: string; // Optional redirect path e.g. /admin/courses or /dashboard/courses
}

export function LessonForm({
  chapterId,
  data,
  courseId,
  redirectPath = "/dashboard/courses",
}: iAppProps) {
  const [pending, startTransition] = useTransition();
  const [lessonType, setLessonType] = useState<"VIDEO" | "QUIZ" | "READING">(
    (data.type as "VIDEO" | "QUIZ" | "READING") || "VIDEO"
  );

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  const initialVideos = [
    {
      videoSource: (data.videoSource as "UPLOAD" | "YOUTUBE") || "UPLOAD",
      videoKey: data.videoKey ?? undefined,
      videoUrl: data.videoUrl ?? "",
      title: data.videoTitle ?? undefined,
    },
    ...(data.additionalVideos || []).map((v) => ({
      videoSource: (v.videoSource as "UPLOAD" | "YOUTUBE") || "UPLOAD",
      videoKey: v.videoKey ?? undefined,
      videoUrl: v.videoUrl ?? "",
      title: v.title ?? undefined,
    })),
  ];

  const form = useForm<LessonSchemaType>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      name: data.title,
      chapterId: chapterId,
      courseId: courseId,
      lessonNumber: data.lessonNumber ?? "",
      type: (data.type as "VIDEO" | "QUIZ" | "READING") ?? "VIDEO",
      description: data.description
        ? typeof data.description === "string" &&
          !data.description.startsWith("{")
          ? JSON.stringify({
              type: "doc",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: data.description }],
                },
              ],
            })
          : data.description
        : undefined,
      videoKey: data.videoKey ?? undefined,
      thumbnailKey: data.thumbnailKey ?? undefined,
      videoUrl: data.videoUrl ?? "",
      videoSource: (data.videoSource as "UPLOAD" | "YOUTUBE") || "UPLOAD",
      videos: initialVideos,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "videos",
  });

  function validateQuiz(): boolean {
    for (const question of quizQuestions) {
      if (!question.question.trim()) {
        toast.error("All questions must have text");
        return false;
      }
      if (question.options.length < 2) {
        toast.error("Each question must have at least 2 options");
        return false;
      }
      if (
        !question.options.some((opt: { isCorrect: boolean }) => opt.isCorrect)
      ) {
        toast.error("Each question must have at least one correct answer");
        return false;
      }
      if (!question.options.every((opt: { text: string }) => opt.text.trim())) {
        toast.error("All options must have text");
        return false;
      }
    }
    return true;
  }

  async function onSubmit(values: LessonSchemaType) {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        updateLesson(values, data.id)
      );

      if (error || result?.status === "error") {
        toast.error(result?.message || "Failed to save lesson");
        return;
      }

      if (lessonType === "QUIZ" && quizQuestions.length > 0) {
        if (!validateQuiz()) return;

        const { data: quizResult, error: quizError } = await tryCatch(
          saveQuiz(
            data.id,
            quizQuestions.map((q) => ({
              question: q.question,
              imageKey: q.imageKey,
              explanation: q.explanation,
              type: q.type,
              options: q.options.map(
                (o: {
                  text: string;
                  matchText?: string;
                  isCorrect: boolean;
                }) => ({
                  text: o.text,
                  matchText: o.matchText,
                  isCorrect: o.isCorrect,
                })
              ),
            }))
          )
        );

        if (quizError || quizResult?.status === "error") {
          toast.error(quizResult?.message || "Failed to save quiz");
          return;
        }
      }

      toast.success("Lesson saved successfully!");
    });
  }

  return (
    <div>
      <Link
        className={buttonVariants({ variant: "outline", className: "mb-6" })}
        href={`${redirectPath}/${courseId}/edit`}
      >
        <ArrowLeft className="size-4" />
        <span>Go Back</span>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Lesson Configuration</CardTitle>
          <CardDescription>
            Configure the content for this lesson
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lesson Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Name..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lessonNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Lesson Number
                      <span className="text-muted-foreground text-sm ml-2 font-normal">
                        e.g., 1.1, 1.5, 2.3
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="1.1"
                        {...field}
                        pattern="^\d+\.\d+$"
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground">
                      If provided, lessons will be ordered by this number
                      instead of position
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lesson Type</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        setLessonType(value as "VIDEO" | "QUIZ" | "READING");
                      }}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select lesson type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="VIDEO">Video Lesson</SelectItem>
                        <SelectItem value="QUIZ">Quiz</SelectItem>
                        <SelectItem value="READING">Reading</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <RichTextEditor field={field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {lessonType === "VIDEO" ? (
                <>
                  <FormField
                    control={form.control}
                    name="thumbnailKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Thumbnail Image</FormLabel>
                        <FormControl>
                          <Uploader
                            onChange={field.onChange}
                            value={field.value}
                            fileTypeAccepted="image"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <FormLabel>Videos</FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          append({
                            videoSource: "UPLOAD",
                            videoKey: "",
                            videoUrl: "",
                          })
                        }
                      >
                        <Plus className="size-4 mr-2" />
                        Add Video
                      </Button>
                    </div>

                    {fields.map((field, index) => (
                      <Card key={field.id}>
                        <CardContent className="pt-6 relative">
                          <div className="absolute top-2 right-2 flex items-center gap-2">
                            <div className="bg-muted px-2 py-1 rounded text-xs font-medium">
                              Video {index + 1}
                            </div>
                            {index > 0 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-destructive hover:text-destructive/90"
                                onClick={() => remove(index)}
                              >
                                <Trash className="size-4" />
                              </Button>
                            )}
                          </div>

                          <FormField
                            control={form.control}
                            name={`videos.${index}.videoSource`}
                            render={({ field }) => (
                              <FormItem className="space-y-4">
                                <FormLabel>Video Source</FormLabel>
                                <Tabs
                                  value={field.value}
                                  onValueChange={field.onChange}
                                  className="w-full"
                                >
                                  <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="UPLOAD">
                                      Local Upload (S3)
                                    </TabsTrigger>
                                    <TabsTrigger value="YOUTUBE">
                                      YouTube Link
                                    </TabsTrigger>
                                  </TabsList>
                                  <TabsContent
                                    value="UPLOAD"
                                    className="space-y-4 mt-4"
                                  >
                                    <FormField
                                      control={form.control}
                                      name={`videos.${index}.videoKey`}
                                      render={({ field: videoField }) => (
                                        <FormItem>
                                          <FormLabel>Video File</FormLabel>
                                          <FormControl>
                                            <Uploader
                                              onChange={videoField.onChange}
                                              value={videoField.value}
                                              fileTypeAccepted="video"
                                            />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                  </TabsContent>
                                  <TabsContent
                                    value="YOUTUBE"
                                    className="space-y-4 mt-4"
                                  >
                                    <FormField
                                      control={form.control}
                                      name={`videos.${index}.videoUrl`}
                                      render={({ field: urlField }) => (
                                        <FormItem>
                                          <FormLabel>YouTube URL</FormLabel>
                                          <FormControl>
                                            <Input
                                              placeholder="https://www.youtube.com/watch?v=..."
                                              {...urlField}
                                            />
                                          </FormControl>
                                          <p className="text-xs text-muted-foreground">
                                            Paste the full YouTube video URL
                                            here.
                                          </p>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                  </TabsContent>
                                </Tabs>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`videos.${index}.title`}
                            render={({ field }) => (
                              <FormItem className="mt-4">
                                <FormLabel>
                                  Video Title{" "}
                                  <span className="text-muted-foreground font-normal">
                                    (Optional)
                                  </span>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Introduction..."
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              ) : lessonType === "QUIZ" ? (
                <QuizBuilder lessonId={data.id} onChange={setQuizQuestions} />
              ) : (
                <div className="border rounded-lg p-6 bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    📖 <strong>Reading Lesson</strong> - Use the description
                    field above as your main content. Write your reading
                    material using the rich text editor.
                  </p>
                </div>
              )}

              <Button disabled={pending} type="submit">
                {pending ? "Saving..." : "Save Lesson"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
