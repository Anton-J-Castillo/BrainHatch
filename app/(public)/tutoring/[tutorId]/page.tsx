import { getTutorProfile } from "@/app/actions/tutoring";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TutoringRequestForm } from "../_components/TutoringRequestForm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Availability, TimeSlot } from "@/lib/types";
import { formatTimeTo12h } from "@/lib/utils";
import { User as IconUser } from "lucide-react";
import { TutorReviewSection } from "../_components/TutorReviewSection";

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

  const isOwnProfile = session?.user.id === tutor.userId;
  const availability = tutor.availability as unknown as Availability;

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

              <div className="mt-4">
                <Button asChild variant="outline" size="sm" className="gap-2">
                  <Link href={`/dashboard/user/${tutor.user.id}`}>
                    <IconUser className="size-4" />
                    View General Profile
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          <Tabs defaultValue="info" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-8">
              <TabsTrigger value="info">Info</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>

            <TabsContent
              value="info"
              className="space-y-8 focus-visible:outline-none"
            >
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

              {availability && Object.keys(availability).length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-3">Availability</h2>
                  <div className="space-y-2">
                    {Object.entries(availability).map(([day, slots]) => (
                      <div key={day} className="flex items-start gap-2">
                        <span className="font-medium capitalize min-w-[100px]">
                          {day}:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {slots.map((slot: TimeSlot, index: number) => (
                            <span
                              key={index}
                              className="text-sm bg-muted px-2 py-1 rounded"
                            >
                              {formatTimeTo12h(slot.start)} -{" "}
                              {formatTimeTo12h(slot.end)}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="reviews" className="focus-visible:outline-none">
              <TutorReviewSection
                tutorId={tutor.id}
                currentUserId={session?.user.id}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: Action Card */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>
                {isOwnProfile ? "Your Profile" : "Book a Session"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-3xl font-bold text-green-600">
                {tutor.hourlyRate === 0 ? "FREE" : `$${tutor.hourlyRate}`}
                <span className="text-base font-normal text-muted-foreground">
                  /hour
                </span>
              </div>

              {session ? (
                isOwnProfile ? (
                  <Button asChild className="w-full">
                    <Link href="/tutoring/apply">Edit your profile</Link>
                  </Button>
                ) : (
                  <TutoringRequestForm
                    tutorId={tutor.id}
                    tutorName={tutor.user.name}
                    studentId={session.user.id}
                    availability={availability}
                  />
                )
              ) : (
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Please sign in to request a session.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
