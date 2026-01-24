"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TutorCard } from "@/app/(public)/tutoring/_components/TutorCard";
import { TutorFilter } from "@/app/(public)/tutoring/_components/TutorFilter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Check,
  Mail,
  Phone,
  Trash2,
  X,
  Search,
  GraduationCap,
  LayoutDashboard,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { formatTimeTo12h, cn } from "@/lib/utils";

import {
  acceptTutoringRequest,
  declineTutoringRequest,
  deleteTutoringRequest,
  markTutoringSuccess,
} from "@/app/actions/tutoring";
import { getOrCreateConversation } from "@/app/dashboard/social/actions";
import { useRouter } from "next/navigation";
import { MessageSquare, Award, Star } from "lucide-react";
import { toast } from "sonner";

interface Tutor {
  id: string;
  bio: string;
  subjects: string[];
  hourlyRate: number;
  user: {
    name: string;
    image: string | null;
  };
}

interface Request {
  id: string;
  studentId: string;
  subject: string;
  bookedSlot: string;
  message: string;
  status: string;
  contactEmail?: string | null;
  contactPhone?: string | null;
  student: {
    name: string;
    image: string | null;
  };
}

interface TutoringClientProps {
  tutors: Tutor[];
  userTutorProfile: {
    id: string;
    status: string;
  } | null;
  requests: Request[];
}

export function TutoringClient({
  tutors,
  userTutorProfile,
  requests,
}: TutoringClientProps) {
  const [activeTab, setActiveTab] = useState("browse");
  const router = useRouter();

  const isApprovedTutor = userTutorProfile?.status === "APPROVED";

  const handleStartChat = async (studentId: string) => {
    try {
      const res = await getOrCreateConversation(studentId);
      if ("error" in res) {
        toast.error(res.error);
        return;
      }
      router.push(`/dashboard/social/chat?id=${res.conversationId}`);
    } catch {
      toast.error("Failed to start chat");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tutoring Hub</h1>
          <p className="text-muted-foreground">
            Browse qualified tutors or manage your own tutoring profile.
          </p>
        </div>
        <Button asChild>
          <Link href="/tutoring/apply">
            {isApprovedTutor ? "Edit Your Tutor Profile" : "Become a Tutor"}
          </Link>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="browse" className="flex items-center gap-2">
            <Search className="size-4" />
            Browse Tutors
          </TabsTrigger>
          <TabsTrigger value="manage" className="flex items-center gap-2">
            <LayoutDashboard className="size-4" />
            {isApprovedTutor ? "My Dashboard" : "Application"}
          </TabsTrigger>
        </TabsList>

        <Separator className="my-6" />

        <TabsContent
          value="browse"
          className="space-y-6 focus-visible:outline-none"
        >
          <TutorFilter />

          {tutors.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed rounded-3xl bg-muted/10">
              <GraduationCap className="size-12 mx-auto mb-4 text-muted-foreground opacity-20" />
              <h3 className="text-lg font-medium">No tutors found</h3>
              <p className="text-muted-foreground mt-1">
                Try adjusting your filters or check back later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tutors.map((tutor) => (
                <TutorCard key={tutor.id} tutor={tutor} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="manage" className="focus-visible:outline-none">
          {!userTutorProfile ? (
            <Card className="text-center py-10 rounded-3xl border-2 border-primary/10 shadow-xl overflow-hidden bg-card/50 backdrop-blur-sm">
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
                    <div className="bg-primary/10 p-3 rounded-2xl mb-3 border border-primary/20">
                      <Calendar className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold">Flexible Schedule</h3>
                    <p className="text-sm text-muted-foreground">
                      Work when you want
                    </p>
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <div className="bg-primary/10 p-3 rounded-2xl mb-3 border border-primary/20">
                      <span className="text-xl font-bold text-primary">$</span>
                    </div>
                    <h3 className="font-semibold">Set Your Rate</h3>
                    <p className="text-sm text-muted-foreground">
                      Control your earnings
                    </p>
                  </div>
                </div>
                <Button
                  asChild
                  size="lg"
                  className="px-12 rounded-2xl font-bold shadow-lg shadow-primary/20 transition-all hover:scale-105"
                >
                  <Link href="/tutoring/apply">Apply Now</Link>
                </Button>
              </CardContent>
            </Card>
          ) : userTutorProfile.status === "PENDING" ? (
            <Card className="rounded-3xl border-2 border-yellow-500/20 bg-yellow-500/5 overflow-hidden">
              <CardHeader className="text-center p-12">
                <div className="size-20 rounded-3xl bg-yellow-500/10 flex items-center justify-center mx-auto mb-6 border border-yellow-500/20">
                  <Calendar className="size-10 text-yellow-500" />
                </div>
                <CardTitle className="text-2xl mb-2">
                  Application Pending
                </CardTitle>
                <CardDescription className="text-lg max-w-2xl mx-auto">
                  Our team is currently reviewing your tutor application.
                  We&rsquo;ll notify you as soon as there&rsquo;s an update!
                </CardDescription>
              </CardHeader>
            </Card>
          ) : userTutorProfile.status === "REJECTED" ? (
            <Card className="rounded-3xl border-2 border-red-500/20 bg-red-500/5 overflow-hidden">
              <CardHeader className="text-center p-12">
                <div className="size-20 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                  <X className="size-10 text-red-500" />
                </div>
                <CardTitle className="text-2xl mb-2">
                  Application Not Approved
                </CardTitle>
                <CardDescription className="mb-6">
                  Your previous application was not approved. You can review
                  your qualifications and try again.
                </CardDescription>
                <Button
                  asChild
                  variant="outline"
                  className="mx-auto rounded-xl"
                >
                  <Link href="/tutoring/apply">Apply Again</Link>
                </Button>
              </CardHeader>
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">My Tutor Dashboard</h2>
                <Button
                  asChild
                  variant="link"
                  className="text-primary hover:text-primary/80 transition-colors"
                >
                  <Link href={`/tutoring/${userTutorProfile.id}`}>
                    View My Public Profile
                  </Link>
                </Button>
              </div>

              <div className="grid gap-6">
                <Card className="rounded-2xl border-2 border-primary/5 shadow-lg overflow-hidden flex flex-col">
                  <CardHeader className="bg-muted/30 pb-4">
                    <CardTitle>Session Requests</CardTitle>
                    <CardDescription>
                      Manage your incoming tutoring session requests.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0 flex flex-col">
                    {requests.length === 0 ? (
                      <div className="text-center py-20 text-muted-foreground flex flex-col items-center">
                        <Mail className="size-12 mb-4 opacity-10" />
                        <p>No pending requests at the moment.</p>
                      </div>
                    ) : (
                      <div className="divide-y">
                        {requests.map((req) => (
                          <div
                            key={req.id}
                            className="p-6 hover:bg-muted/10 transition-colors"
                          >
                            <div className="flex flex-col md:flex-row justify-between gap-6">
                              <div className="space-y-4 flex-1">
                                <div className="flex items-center gap-4">
                                  <Link
                                    href={`/dashboard/user/${req.studentId}`}
                                  >
                                    <Avatar className="size-12 border-2 border-primary/10 hover:border-primary transition-all">
                                      <AvatarImage
                                        src={req.student.image || ""}
                                      />
                                      <AvatarFallback className="font-bold">
                                        {req.student.name.charAt(0)}
                                      </AvatarFallback>
                                    </Avatar>
                                  </Link>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <Link
                                        href={`/dashboard/user/${req.studentId}`}
                                        className="font-bold text-lg hover:text-primary transition-colors truncate"
                                      >
                                        {req.student.name}
                                      </Link>
                                      <Badge
                                        variant={
                                          req.status === "PENDING"
                                            ? "secondary"
                                            : req.status === "ACCEPTED"
                                              ? "default"
                                              : req.status === "COMPLETED"
                                                ? "outline"
                                                : "destructive"
                                        }
                                        className={cn(
                                          "text-xs",
                                          req.status === "COMPLETED" &&
                                            "bg-green-500/10 text-green-600 border-green-500/20",
                                        )}
                                      >
                                        {req.status === "COMPLETED"
                                          ? "SUCCESSFUL"
                                          : req.status}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-primary font-medium">
                                      {req.subject}
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-muted/30 p-4 rounded-xl">
                                  <div className="flex items-center gap-3">
                                    <Calendar className="w-4 h-4 text-primary" />
                                    <div>
                                      <span className="block text-xs text-muted-foreground uppercase font-bold tracking-wider">
                                        Time
                                      </span>
                                      <span className="font-medium">
                                        {req.bookedSlot.includes("-")
                                          ? req.bookedSlot
                                              .split(" ")
                                              .map((part, i) => {
                                                if (
                                                  part.includes(":") &&
                                                  (i === 1 || i === 3)
                                                ) {
                                                  return formatTimeTo12h(part);
                                                }
                                                return part;
                                              })
                                              .join(" ")
                                          : req.bookedSlot}
                                      </span>
                                    </div>
                                  </div>
                                  {req.contactEmail && (
                                    <div className="flex items-center gap-3">
                                      <Mail className="w-4 h-4 text-primary" />
                                      <div>
                                        <span className="block text-xs text-muted-foreground uppercase font-bold tracking-wider">
                                          Email
                                        </span>
                                        <span className="font-medium truncate block max-w-[150px] sm:max-w-none">
                                          {req.contactEmail}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                  {req.contactPhone && (
                                    <div className="flex items-center gap-3">
                                      <Phone className="w-4 h-4 text-primary" />
                                      <div>
                                        <span className="block text-xs text-muted-foreground uppercase font-bold tracking-wider">
                                          Phone
                                        </span>
                                        <span className="font-medium">
                                          {req.contactPhone}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <div className="bg-primary/5 border border-primary/10 p-4 rounded-xl text-sm italic">
                                  <span className="font-bold block not-italic text-xs text-primary uppercase mb-1">
                                    Message from Student:
                                  </span>
                                  &quot;{req.message}&quot;
                                </div>
                              </div>

                              <div className="flex flex-row md:flex-col gap-3 min-w-[150px]">
                                {req.status === "PENDING" && (
                                  <>
                                    <Button
                                      className="w-full bg-blue-600 hover:bg-blue-700 rounded-xl"
                                      size="sm"
                                      onClick={() =>
                                        handleStartChat(req.studentId)
                                      }
                                    >
                                      <MessageSquare className="w-4 h-4 mr-2" />{" "}
                                      Chat
                                    </Button>
                                    <form
                                      action={async () => {
                                        await acceptTutoringRequest(req.id);
                                      }}
                                      className="flex-1"
                                    >
                                      <Button
                                        className="w-full bg-green-600 hover:bg-green-700 rounded-xl"
                                        size="sm"
                                        type="submit"
                                      >
                                        <Check className="w-4 h-4 mr-2" />{" "}
                                        Accept
                                      </Button>
                                    </form>
                                    <form
                                      action={async () => {
                                        await declineTutoringRequest(req.id);
                                      }}
                                      className="flex-1"
                                    >
                                      <Button
                                        variant="destructive"
                                        size="sm"
                                        className="w-full rounded-xl"
                                        type="submit"
                                      >
                                        <X className="w-4 h-4 mr-2" /> Decline
                                      </Button>
                                    </form>
                                  </>
                                )}
                                {req.status === "ACCEPTED" && (
                                  <>
                                    <Button
                                      className="w-full bg-blue-600 hover:bg-blue-700 rounded-xl"
                                      size="sm"
                                      onClick={() =>
                                        handleStartChat(req.studentId)
                                      }
                                    >
                                      <MessageSquare className="w-4 h-4 mr-2" />{" "}
                                      Chat
                                    </Button>
                                    <form
                                      action={async () => {
                                        const res = await markTutoringSuccess(
                                          req.id,
                                        );
                                        if (res.success) {
                                          toast.success(
                                            "Session marked as successful!",
                                          );
                                        } else {
                                          toast.error(
                                            res.error ||
                                              "Failed to mark success",
                                          );
                                        }
                                      }}
                                    >
                                      <Button
                                        className="w-full bg-linear-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl shadow-lg shadow-green-500/20"
                                        size="sm"
                                        type="submit"
                                      >
                                        <Award className="w-4 h-4 mr-2" />{" "}
                                        Success
                                      </Button>
                                    </form>
                                  </>
                                )}
                                {req.status === "COMPLETED" && (
                                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-green-500/5 border border-green-500/10 text-green-600">
                                    <Star className="size-5 mb-1 fill-green-500" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">
                                      Certified Session
                                    </span>
                                  </div>
                                )}
                                {(req.status === "ACCEPTED" ||
                                  req.status === "DECLINED" ||
                                  req.status === "COMPLETED") && (
                                  <form
                                    action={async () => {
                                      await deleteTutoringRequest(req.id);
                                    }}
                                    className="w-full"
                                  >
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="w-full text-muted-foreground hover:bg-destructive hover:text-white rounded-xl transition-all border-dashed"
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                                    </Button>
                                  </form>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
