import { getTutors, getUserTutorProfile } from "@/app/actions/tutoring";
import { TutorCard } from "./_components/TutorCard";
import { TutorFilter } from "./_components/TutorFilter";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const metadata = {
  title: "Find a Tutor | BrainHatch",
  description: "Connect with expert tutors for personalized learning.",
};

export default async function TutoringPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; query?: string }>;
}) {
  const params = await searchParams;
  const tutors = await getTutors({
    subject: params.subject,
    query: params.query,
  });
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Check if user is already a tutor
  const userTutorProfile = session
    ? await getUserTutorProfile(session.user.id)
    : null;
  const isApprovedTutor = userTutorProfile?.status === "APPROVED";

  return (
    <div className="container py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Find a Tutor</h1>
          <p className="text-muted-foreground mt-2">
            Browse our list of qualified tutors and find the perfect match for
            your learning goals.
          </p>
        </div>
        {session ? (
          <Button asChild>
            <Link
              href={
                isApprovedTutor
                  ? `/tutoring/${userTutorProfile.id}`
                  : "/tutoring/apply"
              }
            >
              {isApprovedTutor ? "Edit Your Tutor Profile" : "Become a Tutor"}
            </Link>
          </Button>
        ) : (
          <Button asChild variant="outline">
            <Link href="/login">Sign in to Apply</Link>
          </Button>
        )}
      </div>

      <TutorFilter />

      {tutors.length === 0 ? (
        <div className="text-center py-20 border rounded-lg bg-muted/10">
          <h3 className="text-lg font-medium">No tutors found</h3>
          <p className="text-muted-foreground mt-1">
            Try adjusting your filters or come back later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutors.map((tutor) => (
            <TutorCard key={tutor.id} tutor={tutor} />
          ))}
        </div>
      )}
    </div>
  );
}
