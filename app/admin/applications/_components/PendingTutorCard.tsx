"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { approveTutor, rejectTutor } from "@/app/actions/tutoring";
import { toast } from "sonner";
import { IconCheck, IconX, IconClock } from "@tabler/icons-react";
import { formatDistanceToNow } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface TutorData {
  id: string;
  bio: string;
  subjects: string[];
  hourlyRate: number;
  qualifications: string | null;
  createdAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  };
}

interface PendingTutorCardProps {
  tutor: TutorData;
}

export function PendingTutorCard({ tutor }: PendingTutorCardProps) {
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  async function handleApprove() {
    setIsApproving(true);
    try {
      const result = await approveTutor(tutor.id);

      if (result.success) {
        toast.success(`${tutor.user.name} has been approved as a tutor!`);
      } else {
        toast.error(result.error || "Failed to approve tutor");
      }
    } catch {
      toast.error("Failed to approve tutor");
    } finally {
      setIsApproving(false);
    }
  }

  async function handleReject() {
    setIsRejecting(true);
    try {
      const result = await rejectTutor(tutor.id);

      if (result.success) {
        toast.success(`${tutor.user.name}'s application has been rejected`);
      } else {
        toast.error(result.error || "Failed to reject tutor");
      }
    } catch {
      toast.error("Failed to reject tutor");
    } finally {
      setIsRejecting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage
              src={
                tutor.user.image ??
                `https://avatar.vercel.sh/${tutor.user.email}`
              }
              alt={tutor.user.name}
            />
            <AvatarFallback className="text-xl">
              {tutor.user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-xl">{tutor.user.name}</CardTitle>
            <CardDescription className="mt-1">
              {tutor.user.email}
            </CardDescription>
            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
              <IconClock className="h-4 w-4" />
              <span>
                Applied {formatDistanceToNow(new Date(tutor.createdAt))} ago
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Bio */}
        <div>
          <h4 className="font-semibold mb-2">Bio</h4>
          <p className="text-sm text-muted-foreground">{tutor.bio}</p>
        </div>

        {/* Subjects */}
        <div>
          <h4 className="font-semibold mb-2">Subjects</h4>
          <div className="flex flex-wrap gap-2">
            {tutor.subjects.map((subject) => (
              <Badge key={subject} variant="secondary">
                {subject}
              </Badge>
            ))}
          </div>
        </div>

        {/* Hourly Rate */}
        <div>
          <h4 className="font-semibold mb-2">Hourly Rate</h4>
          <p className="text-2xl font-bold text-primary">
            ${tutor.hourlyRate}
            <span className="text-sm font-normal text-muted-foreground">
              /hour
            </span>
          </p>
        </div>

        {/* Qualifications */}
        {tutor.qualifications && (
          <div>
            <h4 className="font-semibold mb-2">Qualifications</h4>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {tutor.qualifications}
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button disabled={isApproving || isRejecting} className="flex-1">
              <IconCheck className="mr-2 h-4 w-4" />
              {isApproving ? "Approving..." : "Approve"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Approve Tutor</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to approve &quot;{tutor.user.name}&quot;
                as a tutor? They will be able to list courses and accept
                students.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleApprove}>
                Approve Tutor
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              disabled={isApproving || isRejecting}
              className="flex-1"
              variant="destructive"
            >
              <IconX className="mr-2 h-4 w-4" />
              {isRejecting ? "Rejecting..." : "Reject"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reject Application</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to reject &quot;{tutor.user.name}
                &quot;&apos;s application? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleReject}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Reject Application
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
