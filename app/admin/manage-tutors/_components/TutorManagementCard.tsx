"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import { IconTrash } from "@tabler/icons-react";
import { deleteTutor } from "@/app/actions/tutoring";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface TutorManagementCardProps {
  tutor: {
    id: string;
    bio: string;
    subjects: string[];
    hourlyRate: number;
    user: {
      id: string;
      name: string;
      email: string;
      image: string | null;
    };
  };
}

export function TutorManagementCard({ tutor }: TutorManagementCardProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  async function handleDelete() {
    if (!deleteMessage.trim()) {
      toast.error("Please provide a reason for deletion");
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteTutor(tutor.id, deleteMessage);

      if (result.success) {
        toast.success("Tutor removed and notified");
        setIsDialogOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to delete tutor");
      }
    } catch {
      toast.error("Failed to delete tutor");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/user/${tutor.user.id}`}>
              <Avatar className="h-16 w-16 hover:opacity-80 transition-opacity">
                <AvatarImage
                  src={tutor.user.image || ""}
                  alt={tutor.user.name}
                />
                <AvatarFallback>{tutor.user.name.charAt(0)}</AvatarFallback>
              </Avatar>
            </Link>
            <div>
              <Link
                href={`/dashboard/user/${tutor.user.id}`}
                className="hover:underline"
              >
                <CardTitle className="text-xl">{tutor.user.name}</CardTitle>
              </Link>
              <p className="text-sm text-muted-foreground">
                {tutor.user.email}
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {tutor.subjects.map((subject) => (
                  <Badge key={subject} variant="secondary" className="text-xs">
                    {subject}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <AlertDialogTrigger asChild>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/tutoring/${tutor.id}`}>
                    View Public Profile
                  </Link>
                </Button>
                <Button variant="destructive" size="sm">
                  <IconTrash className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              </div>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove Tutor</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove {tutor.user.name} as a tutor. They will
                  receive a notification with your message.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                <label className="text-sm font-medium mb-2 block">
                  Reason for removal (will be sent to tutor):
                </label>
                <Textarea
                  placeholder="Please explain why the tutor is being removed..."
                  value={deleteMessage}
                  onChange={(e) => setDeleteMessage(e.target.value)}
                  rows={4}
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => {
                    e.preventDefault();
                    handleDelete();
                  }}
                  disabled={isDeleting || !deleteMessage.trim()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {isDeleting ? "Removing..." : "Remove Tutor"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div>
            <span className="text-sm font-medium">Hourly Rate: </span>
            <span className="text-sm text-green-600 font-semibold">
              {tutor.hourlyRate === 0 ? "FREE" : `$${tutor.hourlyRate}/hr`}
            </span>
          </div>
          <div>
            <span className="text-sm font-medium">Bio: </span>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {tutor.bio}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
