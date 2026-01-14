import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";
import {
  Star,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Github,
  Youtube,
} from "lucide-react";
import { SignOutButton } from "./_components/SignoutButton";
import { cn } from "@/lib/utils";
import { getLatestSiteReviews } from "@/app/actions/site-reviews";

interface featureProps {
  title: string;
  description: string;
  icon: string;
}

const features: featureProps[] = [
  {
    title: "Comprehensive Courses",
    description:
      "Access tons of courses, carefully designed by professional tutors.",
    icon: "📚",
  },
  {
    title: "Interactive Learning",
    description:
      "Learn with interactive content, quizzes, and assignments to strengthen your learning experience.",
    icon: "🎮",
  },
  {
    title: "Progress Tracking",
    description:
      "Monitor your progress and achievements with comprehensive analytics and beautiful dashboards.",
    icon: "📊",
  },
  {
    title: "Community Support",
    description:
      "Join a community of students and tutors to collaborate and share knowledge.",
    icon: "👥",
  },
];

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const reviewsData = await getLatestSiteReviews(3);

  return (
    <>
      <section className="relative py-20">
        <div className="flex flex-col items-center text-center space-y-8">
          <Badge variant="outline">Modern Online Education For All</Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Improve your Learning Experience
          </h1>
          <p className="max-w-[700px] text-muted-foreground md:text-xl">
            Discover new ways to learn with our innovative, interactive learning
            model. Access High-quality courses anytime, anywhere.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Link
              className={buttonVariants({
                size: "lg",
              })}
              href="/courses"
            >
              Explore Courses
            </Link>

            {session ? (
              <>
                <Link
                  className={buttonVariants({
                    size: "lg",
                  })}
                  href="/dashboard"
                >
                  Go to Dashboard
                </Link>

                <Link
                  className={buttonVariants({
                    size: "lg",
                  })}
                  href="/forums"
                >
                  Forums
                </Link>

                <Link
                  className={buttonVariants({
                    size: "lg",
                  })}
                  href="/tutoring"
                >
                  Tutoring
                </Link>

                <SignOutButton />
              </>
            ) : (
              <Link
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                })}
                href="/login"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-32">
        {features.map((feature, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="text-4xl mb-4">{feature.icon}</div>
              <CardTitle>{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Testimonials Section */}
      <section className="py-20 mb-20 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full bg-primary/5 blur-3xl rounded-full -z-10 opacity-30"></div>

        <div className="text-center mb-16 space-y-4">
          <Badge
            variant="outline"
            className="px-5 py-2 text-sm font-black uppercase tracking-[0.2em] border-primary/20 text-primary bg-primary/5 rounded-full mb-4"
          >
            Testimonials
          </Badge>
          <h2 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase leading-none">
            What Our{" "}
            <span className="text-primary underline decoration-primary/20 underline-offset-8">
              Students
            </span>{" "}
            Say
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
            Join thousands of satisfied learners who have transformed their
            careers with BrainHatch
          </p>
        </div>

        {reviewsData.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reviewsData.map((review, index) => (
                <Card
                  key={index}
                  className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border-primary/5 bg-background/50 backdrop-blur-sm shadow-xl rounded-[2.5rem] overflow-hidden"
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl font-black text-primary border border-primary/10 shadow-inner group-hover:rotate-6 transition-transform">
                        {review.user?.name.charAt(0) || "??"}
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold tracking-tight">
                          {review.user?.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground font-black uppercase tracking-widest opacity-60">
                          {review.occupation || "Verified Student"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1 bg-muted/30 w-fit px-3 py-1.5 rounded-full border border-primary/5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "size-4 transition-all",
                            i < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted-foreground/20"
                          )}
                        />
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed font-medium italic">
                      &quot;{review.comment}&quot;
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-center mt-16">
              <Link
                href="/reviews"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-14 rounded-2xl px-12 border-primary/20 text-primary hover:bg-primary/5 font-black italic tracking-wide transition-all hover:scale-105 active:scale-95",
                })}
              >
                VIEW ALL REVIEWS
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-20 px-8 rounded-[4rem] border-2 border-dashed border-primary/10 bg-muted/10 backdrop-blur-sm max-w-4xl mx-auto space-y-8">
            <div className="size-24 rounded-3xl bg-primary/5 flex items-center justify-center mx-auto mb-4 border border-primary/10 -rotate-12 group">
              <Star className="size-12 text-primary/30 animate-pulse" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-black italic tracking-tighter uppercase opacity-60">
                No reviews yet
              </h3>
              <p className="text-muted-foreground font-medium max-w-xs mx-auto text-lg">
                Be the legendary first person to share your experience with
                BrainHatch!
              </p>
            </div>
            <Link
              href="/reviews/new"
              className={buttonVariants({
                size: "lg",
                className:
                  "h-14 rounded-4xl px-10 font-black italic shadow-2xl shadow-primary/20 transition-all hover:scale-110 active:scale-95",
              })}
            >
              LEAVE A REVIEW NOW
            </Link>
          </div>
        )}
      </section>

      {/* About Me Section */}
      <section className="py-20 mb-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">About Me</h2>
            <div className="w-20 h-1 bg-primary mx-auto mb-6"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">👋</span>
                  Mission Statement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  <strong>About The Author:</strong> My name is Anton and I am
                  currently a high school junior aspiring to use my coding
                  skills to provide free education for everybody.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  I believe that education should be available to everyone, no
                  matter where they are from. This is why I created BrainHatch
                  as a way for students to learn about topics they want for
                  free.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">📞</span>
                  Get In Touch
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary mt-1 shrink-0" />
                  <div>
                    <p className="font-medium">Email</p>
                    <a
                      href="mailto:antonjaredcastillo@gmail.com"
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      antonjaredcastillo@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary mt-1 shrink-0" />
                  <div>
                    <p className="font-medium">Phone</p>
                    <a
                      href="tel:+19514265717"
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      +1 (951) 426-5717
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-1 shrink-0" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-muted-foreground">
                      Temecula, California, US
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all duration-300"
                  >
                    <Instagram size={20} />
                  </a>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all duration-300"
                  >
                    <Github size={20} />
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all duration-300"
                  >
                    <Youtube size={20} />
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
