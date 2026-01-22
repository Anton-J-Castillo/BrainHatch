"use client";

import { AdminLessonType } from "@/app/data/admin/admin-get-lesson";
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
import { ArrowLeft, Trash, Plus, Save } from "lucide-react";
import Link from "next/link";
import { useState, useTransition, useEffect, useCallback, useRef } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { updateLesson, saveQuiz } from "../actions";
import { toast } from "sonner";
import { QuizBuilder, QuizQuestion } from "./QuizBuilder";
import { QuestionsListEditor } from "@/components/dashboard/courses/lessons/QuestionsListEditor";

interface iAppProps {
  data: AdminLessonType;
  chapterId: string;
  courseId: string;
}

export function LessonForm({ chapterId, data, courseId }: iAppProps) {
  const [pending, startTransition] = useTransition();
  const [lessonType, setLessonType] = useState<"VIDEO" | "QUIZ" | "READING">(
    (data.type as "VIDEO" | "QUIZ" | "READING") || "VIDEO",
  );

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  const initialVideos = [
    {
      videoSource: (data.videoSource as "UPLOAD" | "YOUTUBE") || "UPLOAD",
      videoKey: data.videoKey ?? undefined,
      videoUrl: data.videoUrl ?? "",
      title: data.videoTitle ?? undefined, // Use videoTitle for primary
    },
    ...(data.additionalVideos || []).map((v) => ({
      videoSource: (v.videoSource as "UPLOAD" | "YOUTUBE") || "UPLOAD",
      videoKey: v.videoKey ?? undefined,
      videoUrl: v.videoUrl ?? "",
      title: v.title ?? undefined, // Use title directly as per schema mapping
    })),
  ];

  // Helper to migrate legacy simple questions to rich questions
  const initialReadingQuestions =
    (data.readingQuestions as Array<
      QuizQuestion | { question: string; answer: string; options?: undefined }
    >) || [];
  const migratedReadingQuestions = initialReadingQuestions.map((q) => {
    // If it already has 'options', assume it's the new format
    if (q.options) return q;
    // Legacy format: { question: string, answer: string }
    return {
      id: crypto.randomUUID(),
      type: "LIST_IT" as const,
      question: q.question,
      options: [
        {
          id: crypto.randomUUID(),
          text: q.answer,
          isCorrect: true,
        },
      ],
    };
  });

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
      readingQuestions: migratedReadingQuestions,
      flashcards:
        (data.flashcardSets?.find((s) => s.userId === null)?.cards as {
          question: string;
          answer: string;
        }[]) || [],
      rewardOverride: (data.rewardOverride as number | null) ?? undefined,
    },
  });

  const lastSavedValues = useRef<string>(JSON.stringify(form.getValues()));
  const lastSavedQuiz = useRef<string>(JSON.stringify(quizQuestions));
  const [isAutosaving, setIsAutosaving] = useState(false);

  const performSave = useCallback(
    async (values: LessonSchemaType, currentQuiz?: QuizQuestion[]) => {
      const currentValuesStr = JSON.stringify(values);
      const quizToSave = currentQuiz || quizQuestions;
      const currentQuizStr = JSON.stringify(quizToSave);

      const valuesChanged = currentValuesStr !== lastSavedValues.current;
      const quizChanged =
        lessonType === "QUIZ" && currentQuizStr !== lastSavedQuiz.current;

      if (!valuesChanged && !quizChanged) return;

      setIsAutosaving(true);
      try {
        // Save Lesson Data if changed
        if (valuesChanged) {
          const { data: result, error } = await tryCatch(
            updateLesson(values, data.id),
          );
          if (error || result?.status === "error") {
            console.error(
              "Lesson autosave failed:",
              result?.message || "Failed to save lesson",
            );
          } else {
            lastSavedValues.current = currentValuesStr;
          }
        }

        // Save Quiz Data if changed
        if (quizChanged && quizToSave.length > 0) {
          const { data: quizResult, error: quizError } = await tryCatch(
            saveQuiz(
              data.id,
              quizToSave.map((q) => ({
                question: q.question,
                imageKey: q.imageKey,
                explanation: q.explanation,
                type: q.type,
                options: q.options.map((o) => ({
                  text: o.text,
                  matchText: o.matchText,
                  isCorrect: o.isCorrect,
                })),
              })),
            ),
          );

          if (quizError || quizResult?.status === "error") {
            console.error(
              "Quiz autosave failed:",
              quizResult?.message || "Failed to save quiz",
            );
          } else {
            lastSavedQuiz.current = currentQuizStr;
          }
        }
      } catch (err) {
        console.error("Autosave internal error:", err);
      } finally {
        setIsAutosaving(false);
      }
    },
    [data.id, lessonType, quizQuestions],
  );

  useEffect(() => {
    const subscription = form.watch((values) => {
      // Don't autosave if there are validation errors on critical fields
      // and only if specified by user's "debounce for few seconds" rule
      const timer = setTimeout(() => {
        // Safe cast as watch values are partial but we want to try saving if possible
        performSave(values as LessonSchemaType);
      }, 3000);
      return () => clearTimeout(timer);
    });
    return () => subscription.unsubscribe();
  }, [form, performSave]);

  // Passive save every 30 seconds if changed
  useEffect(() => {
    const interval = setInterval(() => {
      const currentValues = form.getValues();
      performSave(currentValues);
    }, 30000);
    return () => clearInterval(interval);
  }, [form, performSave]);

  const {
    fields: flashcardFields,
    append: appendFlashcard,
    remove: removeFlashcard,
  } = useFieldArray({
    control: form.control,
    name: "flashcards",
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
      if (!question.options.some((opt) => opt.isCorrect)) {
        toast.error("Each question must have at least one correct answer");
        return false;
      }
      if (!question.options.every((opt) => opt.text.trim())) {
        toast.error("All options must have text");
        return false;
      }
    }
    return true;
  }

  async function onSubmit(values: LessonSchemaType) {
    startTransition(async () => {
      // Save lesson
      const { data: result, error } = await tryCatch(
        updateLesson(values, data.id),
      );

      if (error || result?.status === "error") {
        toast.error(result?.message || "Failed to save lesson");
        return;
      }

      // Save quiz if applicable
      if (lessonType === "QUIZ" && quizQuestions.length > 0) {
        if (!validateQuiz()) return;

        const { data: quizResult, error: quizError } = await tryCatch(
          saveQuiz(
            data.id,
            quizQuestions.map((q) => ({
              question: q.question,
              imageKey: q.imageKey,
              explanation: q.explanation, // Pass explanation
              type: q.type, // Pass type
              options: q.options.map((o) => ({
                text: o.text,
                matchText: o.matchText, // Pass matchText
                isCorrect: o.isCorrect,
              })),
            })),
          ),
        );

        if (quizError || quizResult?.status === "error") {
          toast.error(quizResult?.message || "Failed to save quiz");
          return;
        }
      }

      toast.success("Lesson saved successfully!");
    });
  }

  const triggerManualSave = useCallback(() => {
    performSave(form.getValues(), quizQuestions);
  }, [form, performSave, quizQuestions]);

  return (
    <div>
      <Link
        className={buttonVariants({ variant: "outline", className: "mb-6" })}
        href={`/admin/courses/${courseId}/edit`}
      >
        <ArrowLeft className="size-4" />
        <span>Go Back</span>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Lesson Configuration</CardTitle>
          <CardDescription className="flex items-center justify-between">
            <span>Configure the content for this lesson</span>
            {isAutosaving && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground animate-pulse">
                <Save className="size-3" />
                Autosaving...
              </span>
            )}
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
                        e.g., 1.1, 1.2.1
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="1.1 or 1.1.1"
                        {...field}
                        pattern="^\d+\.\d+(\.\d+)?$"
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
                name="rewardOverride"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      BrainPoints Reward Override
                      <span className="text-muted-foreground text-sm ml-2 font-normal">
                        (Optional - Leave blank for automatic calculation)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 50"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? undefined
                              : parseInt(e.target.value),
                          )
                        }
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground">
                      If set, this will be the fixed amount of BP awarded for
                      completing this lesson.
                    </p>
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
                <QuizBuilder
                  lessonId={data.id}
                  onChange={setQuizQuestions}
                  onBlur={triggerManualSave}
                />
              ) : (
                <div className="space-y-6">
                  <div className="border rounded-lg p-6 bg-muted/50">
                    <p className="text-sm text-muted-foreground">
                      📖 <strong>Reading Lesson</strong> - Use the description
                      field above as your main content. Write your reading
                      material using the rich text editor.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-lg font-bold">
                        Knowledge Check Questions (Optional)
                      </FormLabel>
                    </div>

                    <p className="text-sm text-muted-foreground">
                      Users will be required to answer these questions correctly
                      before they can mark the lesson as complete.
                    </p>

                    <FormField
                      control={form.control}
                      name="readingQuestions"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <QuestionsListEditor
                              questions={field.value as QuizQuestion[]}
                              onChange={field.onChange}
                              onBlur={triggerManualSave}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <FormLabel className="text-lg font-bold">
                    Official Flashcards (Optional)
                  </FormLabel>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      appendFlashcard({
                        question: "",
                        answer: "",
                      })
                    }
                  >
                    <Plus className="size-4 mr-2" />
                    Add Flashcard
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {flashcardFields.map((field, index) => (
                    <Card key={field.id} className="relative group">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                        onClick={() => removeFlashcard(index)}
                      >
                        <Trash className="size-3" />
                      </Button>
                      <CardContent className="pt-6 space-y-4">
                        <FormField
                          control={form.control}
                          name={`flashcards.${index}.question`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">
                                Question (Front)
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Front side..."
                                  {...field}
                                  className="h-8 text-sm"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`flashcards.${index}.answer`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">
                                Answer (Back)
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Back side..."
                                  {...field}
                                  className="h-8 text-sm"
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
              </div>

              <Button
                disabled={pending}
                type="submit"
                className="w-full sm:w-auto"
              >
                {pending ? "Saving..." : "Save Lesson"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
