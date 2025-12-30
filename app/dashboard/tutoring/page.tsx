import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  getUserTutorProfile,
  getTutorRequests,
  acceptTutoringRequest,
  declineTutoringRequest,
  deleteTutoringRequest,
} from "@/app/actions/tutoring";
import { Badge } from "@/components/ui/badge";
import { Check, X, Mail, Phone, Calendar, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function TutoringDashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <h1 className="text-2xl font-bold mb-4">You must be logged in</h1>
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  const tutorProfile = await getUserTutorProfile(session.user.id);

  // 1. Not a Tutor or Pending/Rejected
  if (!tutorProfile || tutorProfile.status !== "APPROVED") {
    return (
      <div className="container mx-auto py-8 max-w-4xl">
        <Card className="text-center py-10">
          <CardHeader>
            <CardTitle className="text-3xl mb-2">Become a Tutor</CardTitle>
            <CardDescription className="text-lg max-w-2xl mx-auto">
              Share your knowledge and earn money by tutoring students on
              BrainHatch. Set your own rates and schedule.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center gap-8 text-left max-w-lg mx-auto py-6">
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-3 rounded-full mb-3">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold">Flexible Schedule</h3>
                <p className="text-sm text-muted-foreground">
                  Work when you want
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-3 rounded-full mb-3">
                  <span className="text-xl font-bold text-primary">$</span>
                </div>
                <h3 className="font-semibold">Set Your Rate</h3>
                <p className="text-sm text-muted-foreground">
                  Control your earnings
                </p>
              </div>
            </div>

            {tutorProfile?.status === "PENDING" ? (
              <div className="bg-yellow-500/15 text-yellow-600 p-4 rounded-lg">
                <p className="font-medium">
                  Your application is pending review.
                </p>
              </div>
            ) : tutorProfile?.status === "REJECTED" ? (
              <div className="bg-red-500/15 text-red-600 p-4 rounded-lg space-y-2">
                <p className="font-medium">
                  Your previous application was not approved.
                </p>
                <Button asChild variant="outline">
                  <Link href="/tutoring/apply">Apply Again</Link>
                </Button>
              </div>
            ) : (
              <Button asChild size="lg" className="px-8">
                <Link href="/tutoring/apply">Apply Now</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // 2. Approved Tutor Dashboard
  const requests = await getTutorRequests(tutorProfile.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">
          Tutoring Dashboard
        </h1>
        <Button asChild variant="outline">
          <Link href={`/tutoring/${tutorProfile.id}`}>
            View My Public Profile
          </Link>
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Session Requests</CardTitle>
            <CardDescription>
              Manage your incoming tutoring session requests.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {requests.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No pending requests at the moment.
              </div>
            ) : (
              <div className="space-y-6">
                {requests.map((req) => (
                  <div key={req.id} className="border rounded-lg p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Link href={`/dashboard/user/${req.studentId}`}>
                            <Avatar className="hover:opacity-80 transition-opacity">
                              <AvatarImage src={req.student.image || ""} />
                              <AvatarFallback>
                                {req.student.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                          </Link>
                          <div>
                            <Link
                              href={`/dashboard/user/${req.studentId}`}
                              className="hover:underline"
                            >
                              <p className="font-semibold">
                                {req.student.name}
                              </p>
                            </Link>
                            <p className="text-sm text-muted-foreground">
                              {req.subject}
                            </p>
                          </div>
                          <Badge
                            variant={
                              req.status === "PENDING"
                                ? "secondary"
                                : req.status === "ACCEPTED"
                                ? "default"
                                : "destructive"
                            }
                          >
                            {req.status}
                          </Badge>
                        </div>

                        <div className="grid gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium">Requested Time:</span>
                            {req.bookedSlot}
                          </div>
                          {req.contactEmail && (
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">Email:</span>
                              {req.contactEmail}
                            </div>
                          )}
                          {req.contactPhone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">Phone:</span>
                              {req.contactPhone}
                            </div>
                          )}
                        </div>

                        <div className="bg-muted/50 p-3 rounded-md text-sm">
                          <span className="font-medium block mb-1">
                            Message:
                          </span>
                          {req.message}
                        </div>
                      </div>

                      {req.status === "PENDING" && (
                        <div className="flex flex-col gap-2 min-w-[150px]">
                          <form
                            action={async () => {
                              "use server";
                              await acceptTutoringRequest(req.id);
                            }}
                          >
                            <Button
                              className="w-full bg-green-600 hover:bg-green-700"
                              size="sm"
                              type="submit"
                            >
                              <Check className="w-4 h-4 mr-2" /> Accept
                            </Button>
                          </form>
                          <form
                            action={async () => {
                              "use server";
                              await declineTutoringRequest(req.id);
                            }}
                          >
                            <Button
                              variant="destructive"
                              size="sm"
                              className="w-full"
                              type="submit"
                            >
                              <X className="w-4 h-4 mr-2" /> Decline
                            </Button>
                          </form>
                        </div>
                      )}

                      {(req.status === "ACCEPTED" ||
                        req.status === "DECLINED") && (
                        <div className="flex flex-col gap-2 min-w-[150px]">
                          <form
                            action={async () => {
                              "use server";
                              await deleteTutoringRequest(req.id);
                            }}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
                              type="submit"
                            >
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </Button>
                          </form>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
