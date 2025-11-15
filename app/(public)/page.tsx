import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";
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
                <p className="max-w-[700px] text-muted-foreground md: text-xl">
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
    </>
  );
}
