import { z } from "zod";

export const courseLevels = ["Beginner", "Intermediate", "Advanced"] as const;

export const courseStatus = ["Draft", "Published", "Archived"] as const;

export const courseCategories = [
  "Development",
  "Business",
  "Finance",
  "IT & Software",
  "Engineering",
  "Office Productivity",
  "Personal Development",
  "Design",
  "Marketing",
  "Health & Fitness",
  "Music",
  "Teaching & Academics",
] as const;

export const courseSchema = z.object({
  title: z
    .string()
    .min(3, { message: "Title must be at least 3 characters long" })
    .max(100, { message: "Title must be at most 100 characters long" }),

  description: z
    .string()
    .min(3, { message: "Description must be at least 3 characters long" })
    .max(100000, {
      message: "Description must be at most 100000 characters long",
    }),

  fileKey: z.string().min(1, { message: "File is required" }),

  price: z.coerce
    .number()
    .min(0, { message: "Price cannot be negative" })
    .max(999999, { message: "Price must be at most $9,999.99" }),

  duration: z.coerce
    .number()
    .min(1, { message: "Duration must be at least 1 hour" })
    .max(500, { message: "Duration must be at most 500 hours" }),

  level: z.enum(courseLevels, {
    message: "Please select a valid course level",
  }),

  category: z.enum(courseCategories, {
    message: "Category is required",
  }),

  smallDescription: z
    .string()
    .min(3, { message: "Small description must be at least 3 characters long" })
    .max(500, {
      message: "Small description must be at most 200 characters long",
    }),

  slug: z
    .string()
    .min(3, { message: "Slug must be at least 3 characters long" }),

  status: z.enum(courseStatus, {
    message: "Please select a valid course status",
  }),
  prerequisites: z.array(z.string()).optional(),
});

export const chapterSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters long" }),
  courseId: z.string().uuid({ message: "Invalid course id" }),
});

// Match QuestionType from QuestionsListEditor
export const questionTypeEnum = z.enum([
  "MULTIPLE_CHOICE",
  "SELECT_ALL",
  "LIST_IT",
  "MATCHING",
  "ORDER",
]);

export const richQuestionSchema = z.object({
  id: z.string().optional(),
  type: questionTypeEnum,
  question: z.string().min(1, "Question is required"),
  imageKey: z.string().optional(),
  explanation: z.string().optional(),
  options: z
    .array(
      z.object({
        id: z.string().optional(),
        text: z.string().min(1, "Option text is required"),
        matchText: z.string().optional(),
        isCorrect: z.boolean(),
      }),
    )
    .min(2, "At least 2 options required"),
});

export const quizQuestionSchema = z.object({
  question: z.string().min(1, "Question is required"),
  options: z
    .array(
      z.object({
        text: z.string().min(1, "Option text is required"),
        isCorrect: z.boolean(),
      }),
    )
    .min(2, "At least 2 options required")
    .max(6, "Maximum 6 options"),
});

export const quizSchema = z.object({
  lessonId: z.string(),
  questions: z
    .array(quizQuestionSchema)
    .min(1, "At least one question required"),
});

export const lessonSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters long" }),
  courseId: z.string().uuid({ message: "Invalid course id" }),
  chapterId: z.string().uuid({ message: "Invalid chapter id" }),
  description: z
    .string()
    .min(3, { message: "Description must be at least 3 characters long" })
    .optional(),
  lessonNumber: z
    .string()
    .regex(
      /^\d+\.\d+(\.\d+)?$/,
      "Format must be X.X or X.X.X (e.g., 1.1, 1.2.1)",
    )
    .optional(),

  type: z.enum(["VIDEO", "QUIZ", "READING"]),
  thumbnailKey: z.string().optional(),
  videoKey: z.string().optional(),
  videoUrl: z.string().url().or(z.literal("")).optional(),
  videoSource: z.enum(["UPLOAD", "YOUTUBE"]),
  videos: z
    .array(
      z.object({
        videoSource: z.enum(["UPLOAD", "YOUTUBE"]),
        videoKey: z.string().optional(),
        videoUrl: z.string().url().or(z.literal("")).optional(),
        title: z.string().optional(),
      }),
    )
    .optional(),
  readingQuestions: z.array(richQuestionSchema).optional(),
  rewardOverride: z.number().optional(),
  flashcards: z
    .array(
      z.object({
        question: z.string().min(1, "Question is required"),
        answer: z.string().min(1, "Answer is required"),
      }),
    )
    .optional(),
});

export type CourseSchemaType = z.infer<typeof courseSchema>;
export type ChapterSchemaType = z.infer<typeof chapterSchema>;
export type LessonSchemaType = z.infer<typeof lessonSchema>;

export type QuizQuestionSchemaType = z.infer<typeof quizQuestionSchema>;
export type QuizSchemaType = z.infer<typeof quizSchema>;
