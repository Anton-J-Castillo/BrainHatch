import {
  getIndividualCourse,
  type CourseWithRelations,
} from "@/app/data/course/get-course";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  IconBook,
  IconCategory,
  IconChartBar,
  IconChevronDown,
  IconClock,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Card, CardContent } from "@/components/ui/card";
import { CheckIcon, BookOpen, FileQuestion } from "lucide-react"; // Add BookOpen, FileQuestion
import { checkIfCourseBought } from "@/app/data/user/user-is-enrolled";
import Link from "next/link";
import { EnrollmentButton } from "./_components/EnrollmentButton";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CourseReviews } from "./_components/CourseReviews";
import { getCourseReviews } from "@/app/actions/reviews";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { cn, constructS3Url } from "@/lib/utils";
import { prisma } from "@/lib/db";
import { CourseCertificate } from "@/components/certificates/CourseCertificate";

type Params = Promise<{ slug: string }>;
type Chapter = NonNullable<CourseWithRelations>["chapter"][number];
type Lesson = Chapter["lessons"][number];

export default async function SlugPage({ params }: { params: Params }) {
  const { slug } = await params;
  const course = await getIndividualCourse(slug);
  const isEnrolled = await checkIfCourseBought(course.id);
  const reviews = await getCourseReviews(course.id);
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("SlugPage: Error getting session ->", error);
  }

  const enrollment = session?.user
    ? await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: session.user.id,
            courseId: course.id,
          },
        },
      })
    : null;

  const isCompleted = !!enrollment?.completedAt;

  // Helper function to get icon and color based on lesson type
  function getLessonIcon(type: string | null) {
    switch (type) {
      case "QUIZ":
        return {
          Icon: FileQuestion,
          color:
            "text-purple-600 border-purple-600/20 bg-purple-50 dark:bg-purple-900/20",
        };
      case "READING":
        return {
          Icon: BookOpen,
          color:
            "text-blue-600 border-blue-600/20 bg-blue-50 dark:bg-blue-900/20",
        };
      default: // VIDEO
        return {
          Icon: IconPlayerPlay,
          color: "text-primary border-primary/20 bg-background",
        };
    }
  }

  // Helper function to get type badge
  function getTypeBadge(type: string | null) {
    switch (type) {
      case "VIDEO":
        return (
          <Badge
            variant="outline"
            className="text-xs bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300"
          >
            VIDEO
          </Badge>
        );
      case "QUIZ":
        return (
          <Badge
            variant="outline"
            className="text-xs bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300"
          >
            Quiz
          </Badge>
        );
      case "READING":
        return (
          <Badge
            variant="outline"
            className="text-xs bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
          >
            Reading
          </Badge>
        );
      default:
        return null;
    }
  }

  const thumbnailUrl = constructS3Url(course.fileKey || "");

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 mt-5">
      <div className="order-1 lg:col-span-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl shadow-lg group">
          {thumbnailUrl.toLowerCase().endsWith(".html") ? (
            <iframe
              src={thumbnailUrl}
              className="w-full h-full object-cover pointer-events-none border-none"
              title="Course Thumbnail"
              sandbox="allow-scripts allow-same-origin"
              tabIndex={-1}
            />
          ) : (
            <Image
              width={600}
              height={400}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              src={thumbnailUrl}
              alt="Thumbnail Image of Course"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black-20 to-transparent pointer-events-none"></div>
        </div>
        <div className="mt-8 space-y-6">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight">
              {course.title}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed line-clamp-2 wrap-break-word">
              {course.smallDescription}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {course.type === "USER_MADE" && course.user && (
              <Link href={`/dashboard/user/${course.user.id}`}>
                <Badge
                  variant="secondary"
                  className="flex items-center gap-1.5 px-2 py-1 rounded-full border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer"
                >
                  <Avatar className="size-12 border-2 border-primary/20">
                    <AvatarImage src={course.user.image || ""} />
                    <AvatarFallback>
                      {course.user.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-medium text-primary">
                    By {course.user.name}
                  </span>
                </Badge>
              </Link>
            )}
            <Badge className="flex items-center gap-1 px-3 py-1">
              <IconChartBar className="size-4" />
              <span>{course.level}</span>
            </Badge>
            <Badge className="flex items-center gap-1 px-3 py-1">
              <IconCategory className="size-4" />
              <span>{course.category}</span>
            </Badge>
            <Badge className="flex items-center gap-1 px-3 py-1">
              <IconClock className="size-4" />
              <span>{course.duration} hours</span>
            </Badge>
          </div>

          <Separator className="my-8" />

          <div className="space-y-6">
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="w-full justify-start mb-6">
                <TabsTrigger
                  value="description"
                  className="flex-1 lg:flex-none"
                >
                  Description
                </TabsTrigger>
                <TabsTrigger value="reviews" className="flex-1 lg:flex-none">
                  Reviews ({reviews.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="space-y-6">
                <h2 className="text-3xl font-semibold tracking-tight">
                  Course Description
                </h2>
                <div className="max-h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-muted">
                  <RenderDescription json={JSON.parse(course.description)} />
                </div>
              </TabsContent>

              <TabsContent value="reviews">
                <CourseReviews
                  courseId={course.id}
                  currentUser={session?.user || null}
                  reviews={reviews}
                  isEnrolled={isEnrolled}
                />
              </TabsContent>
            </Tabs>
          </div>

          {course.type === "ORIGINAL" && (
            <div className="mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black italic tracking-tight uppercase">
                  {isCompleted
                    ? "Your Course Certificate"
                    : "Certificate Preview"}
                </h2>
                <p className="text-muted-foreground font-medium">
                  {isCompleted
                    ? "Congratulations! You've mastered this course. Here is your official certification."
                    : "Complete all lessons to earn this official BRAINHATCH certificate."}
                </p>
              </div>
              <div className="mx-auto max-w-4xl h-fit">
                <CourseCertificate
                  courseTitle={course.title}
                  userName={session?.user.name || "Scholar"}
                  completedAt={enrollment?.completedAt || new Date(0)}
                  duration={course.duration}
                  category={course.category}
                  level={course.level}
                  isPreview={!isCompleted}
                />
              </div>
              <div className="flex justify-center pt-4">
                <p className="text-sm text-muted-foreground italic font-medium text-center max-w-lg">
                  {isCompleted
                    ? "This certificate is a testament to your hard work and dedication. Share it with your network!"
                    : "Our certificates are recognized as a mark of excellence in advanced learning. Your name will appear here upon completion."}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-12 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-semibold tracking-tight">
              Course Content
            </h2>
            <div>
              {course.chapter.length} chapters |{" "}
              {course.chapter.reduce(
                (total: number, chapter: Chapter) =>
                  total + chapter.lessons.length,
                0,
              ) || 0}{" "}
              Lessons
            </div>
          </div>

          <div className="space-y-4">
            {course.chapter.map((chapter: Chapter, index: number) => (
              <Collapsible key={chapter.id} defaultOpen={index === 0}>
                <Card className="p-0 overflow-hidden border-2 transition-all duration-200 hover:shadow-md gap-0">
                  <CollapsibleTrigger asChild>
                    <div>
                      <CardContent className="p-6 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <p className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                              {index + 1}
                            </p>
                            <div>
                              <h3 className="text-xl font-semibold text-left">
                                {chapter.title}
                              </h3>
                              <p className="text-sm text-muted-foreground mt-1 text-left">
                                {chapter.lessons.length} lesson
                                {chapter.lessons.length !== 1 ? "s" : ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="text-xs">
                              {chapter.lessons.length} lesson
                              {chapter.lessons.length !== 1 ? "s" : ""}
                            </Badge>

                            <IconChevronDown className="size-5 text-muted-foreground" />
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="p-6 space-y-4 bg-muted/30">
                      {chapter.lessons.map(
                        (lesson: Lesson, lessonIndex: number) => {
                          const { Icon, color } = getLessonIcon(lesson.type);
                          return (
                            <div
                              key={lesson.id}
                              className="flex items-center justify-between p-4 rounded-xl border bg-background hover:border-primary/5 transition-all group/lesson shadow-xs"
                            >
                              <div className="flex items-center gap-4">
                                <div
                                  className={cn(
                                    "size-10 rounded-lg border-2 flex items-center justify-center transition-transform group-hover/lesson:scale-110 shadow-xs",
                                    color,
                                  )}
                                >
                                  <Icon className="size-5" />
                                </div>
                                <div>
                                  <h4 className="font-semibold flex items-center gap-2">
                                    {lesson.title}
                                    {getTypeBadge(lesson.type)}
                                  </h4>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Lesson {lessonIndex + 1}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
          </div>
        </div>
      </div>

      {/* Enrollment Card */}
      <div className="order-2 lg:col-span-1">
        <div className="sticky top-20">
          <Card className="py-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-medium">Price:</span>
                <span className="text-2xl font-bold text-primary">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(course.price)}
                </span>
              </div>

              <div className="mb-6 space-y-3 rounded-lg bg-muted p-4">
                <h4 className="font-medium">What you will get:</h4>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <IconClock className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Course Duration</p>
                      <p className="text-sm text-muted-foreground">
                        {course.duration} hours
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <IconChartBar className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Course Level</p>
                      <p className="text-sm text-muted-foreground">
                        {course.level}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <IconCategory className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Course Category</p>
                      <p className="text-sm text-muted-foreground">
                        {course.category}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <IconBook className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Total Lessons</p>
                      <p className="text-sm text-muted-foreground">
                        {course.chapter.reduce(
                          (total: number, chapter: Chapter) =>
                            total + chapter.lessons.length,
                          0,
                        ) || 0}{" "}
                        Lessons
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6 space-y-3">
                <h4>This course includes:</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <div className="p-1 rounded-full bg-green-500/10 text-green-500">
                      <CheckIcon className="size-3" />
                    </div>
                    <span>Full lifetime access</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <div className="p-1 rounded-full bg-green-500/10 text-green-500">
                      <CheckIcon className="size-3" />
                    </div>
                    <span>Access on mobile and desktop</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <div className="p-1 rounded-full bg-green-500/10 text-green-500">
                      <CheckIcon className="size-3" />
                    </div>
                    <span>Hands on Tutoring</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <div className="p-1 rounded-full bg-green-500/10 text-green-500">
                      <CheckIcon className="size-3" />
                    </div>
                    <span>Access to Community Group Chat</span>
                  </li>
                </ul>
              </div>
              {isEnrolled ? (
                <Link
                  className={buttonVariants({ className: "w-full" })}
                  href="/dashboard"
                >
                  Watch Course
                </Link>
              ) : (
                <EnrollmentButton courseId={course.id} />
              )}

              <p className="mt-3 text-center text-xs text-muted-foreground">
                30-day money-back guarantee
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
