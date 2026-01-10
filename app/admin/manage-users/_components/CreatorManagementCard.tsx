"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { removeCreator } from "@/app/actions/manage-users";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface CreatorManagementCardProps {
  creator: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    createdAt: Date;
  };
}

export function CreatorManagementCard({ creator }: CreatorManagementCardProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  async function handleDelete() {
    if (!deleteMessage.trim()) {
      toast.error("Please provide a reason for removal");
      return;
    }

    setIsDeleting(true);
    try {
      const result = await removeCreator(creator.id, deleteMessage);

      if (result.success) {
        toast.success("Creator removed and notified");
        setIsDialogOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to remove creator");
      }
    } catch {
      toast.error("Failed to remove creator");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 w-full">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <Link href={`/dashboard/user/${creator.id}`}>
              <Avatar className="h-16 w-16 hover:opacity-80 transition-opacity">
                <AvatarImage
                  src={creator.image || ""}
                  alt={creator.name || creator.email}
                />
                <AvatarFallback>
                  {(creator.name || creator.email.split("@")[0])
                    .charAt(0)
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </Link>
            <div className="min-w-0">
              <Link
                href={`/dashboard/user/${creator.id}`}
                className="hover:underline block truncate"
              >
                <CardTitle className="text-xl truncate">
                  {creator.name || creator.email.split("@")[0]}
                </CardTitle>
              </Link>
              <p className="text-sm text-muted-foreground truncate">
                {creator.email}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Creator since {new Date(creator.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <IconTrash className="h-4 w-4 mr-2" />
                Remove
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove Creator</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove {creator.name || creator.email.split("@")[0]}{" "}
                  as a creator. They will receive a notification with your
                  message.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                <label className="text-sm font-medium mb-2 block">
                  Reason for removal (will be sent to creator):
                </label>
                <Textarea
                  placeholder="Please explain why the creator is being removed..."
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
                  {isDeleting ? "Removing..." : "Remove Creator"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
    </Card>
  );
}
