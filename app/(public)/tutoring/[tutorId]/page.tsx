import { getTutorProfile } from "@/app/actions/tutoring";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TutoringRequestForm } from "../_components/TutoringRequestForm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tutorId: string }>;
}) {
  const { tutorId } = await params;
  const tutor = await getTutorProfile(tutorId);
  if (!tutor) return { title: "Tutor Not Found" };
  return {
    title: `${tutor.user.name} - Tutor Profile | BrainHatch`,
    description: tutor.bio.substring(0, 160),
  };
}

export default async function TutorProfilePage({
  params,
}: {
  params: Promise<{ tutorId: string }>;
}) {
  const { tutorId } = await params;
  const tutor = await getTutorProfile(tutorId);
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!tutor) {
    notFound();
  }

  return (
    <div className="container py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Profile Info */}
        <div className="md:col-span-2 space-y-8">
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={tutor.user.image || ""} alt={tutor.user.name} />
              <AvatarFallback className="text-2xl">
                {tutor.user.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold">{tutor.user.name}</h1>
              <div className="flex flex-wrap gap-2 mt-3">
                {tutor.subjects.map((subject) => (
                  <Badge key={subject} variant="secondary">
                    {subject}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h2 className="text-xl font-semibold mb-3">About Me</h2>
            <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {tutor.bio}
            </p>
          </div>

          {tutor.qualifications && (
            <div>
              <h2 className="text-xl font-semibold mb-3">Qualifications</h2>
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {tutor.qualifications}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Action Card */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Book a Session</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-3xl font-bold">
                ${tutor.hourlyRate}
                <span className="text-base font-normal text-muted-foreground">
                  /hour
                </span>
              </div>

              {session ? (
                session.user.id !== tutor.userId ? (
                  <TutoringRequestForm
                    tutorId={tutor.id}
                    tutorName={tutor.user.name}
                    studentId={session.user.id}
                  />
                ) : (
                  <div className="p-4 bg-muted rounded-md text-center text-sm">
                    This is your profile
                  </div>
                )
              ) : (
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Please sign in to request a session.
                  </p>
                  {/* Link to login would go here */}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
