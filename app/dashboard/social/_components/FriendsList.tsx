"use client";

import { Card, CardContent } from "@/components/ui/card";
import { UserAvatarWithBorder } from "@/components/cosmetics/UserAvatarWithBorder";
import { Button } from "@/components/ui/button";
import {
  IconMessage,
  IconUserMinus,
  IconCheck,
  IconX,
  IconLoader2,
} from "@tabler/icons-react";
import {
  acceptFriendRequest,
  removeFriend,
  getOrCreateConversation,
} from "../actions";
import { toast } from "sonner";
import { useTransition, useState } from "react";
import Link from "next/link";
import { IconUsers } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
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

interface Friend {
  id: string;
  friend: {
    id: string;
    name: string | null;
    image: string | null;
    equippedBorderUrl?: string | null;
  };
}

interface IncomingRequest {
  id: string;
  sender: {
    id: string;
    name: string | null;
    image: string | null;
    equippedBorderUrl?: string | null;
  };
}

interface FriendsListProps {
  initialFriends: Friend[];
  incomingRequests: IncomingRequest[];
}

export function FriendsList({
  initialFriends,
  incomingRequests,
}: FriendsListProps) {
  const [isPending, startTransition] = useTransition();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const router = useRouter();

  const handleAccept = (requestId: string) => {
    startTransition(async () => {
      const res = await acceptFriendRequest(requestId);
      if (res.success) {
        toast.success("Friend request accepted!");
      } else {
        toast.error(res.error || "Failed to accept request");
      }
    });
  };

  const handleUnfriend = (friendId: string) => {
    setLoadingId(friendId);
    startTransition(async () => {
      const res = await removeFriend(friendId);
      if (res.success) {
        toast.success("Friend removed");
      } else {
        toast.error(res.error || "Failed to remove friend");
      }
      setLoadingId(null);
    });
  };

  const handleMessage = (participantId: string) => {
    setLoadingId(participantId);
    startTransition(async () => {
      const res = await getOrCreateConversation(participantId);
      if (res.success) {
        toast.info("Opening conversation...");
        router.push(`/dashboard/social/chat/${res.conversationId}`);
      } else {
        toast.error(res.error || "Failed to open conversation");
      }
      setLoadingId(null);
    });
  };

  return (
    <div className="space-y-8">
      {incomingRequests.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Friend Requests ({incomingRequests.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {incomingRequests.map((req) => (
              <Card key={req.id} className="bg-primary/5 border-primary/20">
                <CardContent className="p-4 flex items-center justify-between">
                  <Link
                    href={`/dashboard/user/${req.sender.id}`}
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                  >
                    <UserAvatarWithBorder
                      src={req.sender.image || ""}
                      alt={req.sender.name || "User"}
                      borderUrl={req.sender.equippedBorderUrl}
                      className="size-10"
                      fallback={req.sender.name?.charAt(0)}
                    />
                    <p className="font-medium text-sm">{req.sender.name}</p>
                  </Link>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8 text-green-500 hover:bg-green-500/10"
                      onClick={() => handleAccept(req.id)}
                      disabled={isPending}
                    >
                      <IconCheck className="size-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8 text-destructive hover:bg-destructive/10"
                      disabled={isPending}
                    >
                      <IconX className="size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-1">
          All Friends ({initialFriends.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {initialFriends.map((friendship) => (
            <Card key={friendship.id} className="overflow-hidden group">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Link href={`/dashboard/user/${friendship.friend.id}`}>
                    <UserAvatarWithBorder
                      src={friendship.friend.image || ""}
                      alt={friendship.friend.name || "Friend"}
                      borderUrl={friendship.friend.equippedBorderUrl}
                      className="size-12 border-2 border-primary/10 transition-transform hover:scale-105"
                      fallback={friendship.friend.name?.charAt(0)}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/dashboard/user/${friendship.friend.id}`}
                      className="hover:underline"
                    >
                      <h3 className="font-semibold truncate">
                        {friendship.friend.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="size-2 rounded-full bg-green-500" />
                      Active
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => handleMessage(friendship.friend.id)}
                    disabled={isPending && loadingId === friendship.friend.id}
                  >
                    {loadingId === friendship.friend.id ? (
                      <IconLoader2 className="size-4 animate-spin" />
                    ) : (
                      <IconMessage className="size-4" />
                    )}
                    Message
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        disabled={
                          isPending && loadingId === friendship.friend.id
                        }
                      >
                        <IconUserMinus className="size-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove Friend</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to remove{" "}
                          <strong>{friendship.friend.name}</strong> from your
                          friends list? This will also remove you from their
                          list.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleUnfriend(friendship.friend.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {isPending && loadingId === friendship.friend.id ? (
                            <IconLoader2 className="size-4 animate-spin mr-2" />
                          ) : (
                            <IconUserMinus className="size-4 mr-2" />
                          )}
                          Remove Friend
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}

          {initialFriends.length === 0 && incomingRequests.length === 0 && (
            <div className="col-span-full py-16 text-center bg-muted/20 rounded-xl border-2 border-dashed">
              <IconUsers className="size-12 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground font-medium">
                Your social circle is a bit quiet.
              </p>
              <Button asChild variant="link" className="mt-2 text-primary">
                <Link href="/dashboard/social/add">Find and add friends</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
