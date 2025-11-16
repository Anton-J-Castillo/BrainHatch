import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";
import { Star, Mail, Phone, MapPin } from "lucide-react";
import { SignOutButton } from "./_components/SignoutButton";

interface featureProps {
    title: string;
    description: string;
    icon: string;
}

const features: featureProps[] = [
    {
        title: 'Comprehensive Courses',
        description: 'Access tons of courses, carefully designed by professional tutors.',
        icon: '📚'
    },
    {
        title: "Interactive Learning",
        description: 'Learn with interactive content, quizzes, and assignments to strengthen your learning experience.',
        icon: '🎮'
    },
    {
        title: 'Progress Tracking',
        description: 'Monitor your progress and achievements with comprehensive analytics and beautiful dashboards.',
        icon: '📊'
    },
    {
        title: 'Community Support',
        description: 'Join a community of students and tutors to collaborate and share knowledge.',
        icon: '👥',
    },
]

interface ReviewProps {
    name: string;
    role: string;
    content: string;
    rating: number;
    avatar?: string;
}

// Edit these reviews as needed
const reviews: ReviewProps[] = [
    {
        name: "Spongebob Squarepants",
        role: "Fast Food Employee",
        content: "BrainHatch transformed my career! The Python course was incredibly well-structured and the interactive lessons made complex concepts easy to understand.",
        rating: 5,
    },
    {
        name: "Marlon",
        role: "Mogger",
        content: "The progress tracking feature kept me motivated throughout my learning journey. I've completed 5 courses and landed my dream job!",
        rating: 5,
    },
    {
        name: "IShowSpeed",
        role: "Streamer",
        content: "As a complete beginner, I was nervous about learning to code. BrainHatch's supportive community and excellent instructors made all the difference.",
        rating: 5,
    },
];

export default async function Home() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

  return (
    <>
        <section className="relative py-20">
            <div className="flex flex-col items-center text-center space-y-8">
                <Badge variant="outline">Modern Online Education For All</Badge>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
                    Improve your Learning Experience
                </h1>
                <p className="max-w-[700px] text-muted-foreground md:text-xl">
                    Discover new ways to learn with our innovative, interactive learning model. Access High-quality courses anytime, anywhere.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 mt-8">
                    <Link className={buttonVariants({
                        size: "lg",
                    })} 
                    href="/courses"
                    >
                        Explore Courses
                    </Link>

                    {session ? (
                        <>
                            <Link className={buttonVariants({
                                size: "lg",
                            })} 
                            href="/dashboard"
                            >
                                Go to Dashboard
                            </Link>

                            <Link className={buttonVariants({
                                size: "lg",
                            })} 
                            href="/forums"
                            >
                                Forums
                            </Link>

                            <SignOutButton />
                        </>
                    ) : (
                        <Link className={buttonVariants({
                            size: "lg",
                            variant: 'outline',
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
        <section className="py-20 mb-20">
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Students Say</h2>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Join thousands of satisfied learners who have transformed their careers with BrainHatch
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reviews.map((review, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                                    {review.name.charAt(0)}
                                </div>
                                <div>
                                    <CardTitle className="text-lg">{review.name}</CardTitle>
                                    <p className="text-sm text-muted-foreground">{review.role}</p>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                {Array.from({ length: review.rating }).map((_, i) => (
                                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground italic">{review.content}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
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
                                <strong>About The Author:</strong> My name is Anton and I am currently a high school junior aspiring to use my coding skills to provide free education for everybody.
                            </p>
                            <p className="text-muted-foreground leading-relaxed">
                                I believe that education should be available to everyone, no matter where they are from. This is why I created BrainHatch as a way for students to learn about topics they want for free.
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
                                    <a href="mailto:brainhatchofficial@gmail.com" className="text-muted-foreground hover:text-primary transition-colors">
                                        brainhatchofficial@gmail.com
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Phone className="w-5 h-5 text-primary mt-1 shrink-0" />
                                <div>
                                    <p className="font-medium">Phone</p>
                                    <a href="tel:+19514265717" className="text-muted-foreground hover:text-primary transition-colors">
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
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    </>
  );
}