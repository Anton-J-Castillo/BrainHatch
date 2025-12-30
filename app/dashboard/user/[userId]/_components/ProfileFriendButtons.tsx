"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  IconUserPlus,
  IconCheck,
  IconClock,
  IconChevronDown,
  IconChevronUp,
  IconUserCheck,
  IconUserX,
  IconLoader2,
} from "@tabler/icons-react";
import {
  sendFriendRequest,
  acceptFriendRequest,
  removeFriend,
} from "@/app/dashboard/social/actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ProfileFriendButtonsProps {
  targetUserId: string;
  targetUserName: string;
  friendshipStatus: {
    isFriend: boolean;
    hasSentRequest: boolean;
    hasReceivedRequest: boolean;
    receivedRequestId: string | null;
  };
}

export function ProfileFriendButtons({
  targetUserId,
  targetUserName,
  friendshipStatus,
}: ProfileFriendButtonsProps) {
  const [isPending, startTransition] = useTransition();
  const [showRequests, setShowRequests] = useState(false);
  const [localStatus, setLocalStatus] = useState(friendshipStatus);

  const handleAddFriend = () => {
    startTransition(async () => {
      const res = await sendFriendRequest(targetUserId);
      if (res.success) {
        toast.success("Friend request sent!");
        setLocalStatus((prev) => ({ ...prev, hasSentRequest: true }));
      } else {
        toast.error(res.error || "Failed to send request");
      }
    });
  };

  const handleAccept = () => {
    if (!localStatus.receivedRequestId) return;
    startTransition(async () => {
      const res = await acceptFriendRequest(localStatus.receivedRequestId!);
      if (res.success) {
        toast.success("Friend request accepted!");
        setLocalStatus({
          isFriend: true,
          hasSentRequest: false,
          hasReceivedRequest: false,
          receivedRequestId: null,
        });
        setShowRequests(false);
      } else {
        toast.error(res.error || "Failed to accept request");
      }
    });
  };

  const handleDecline = () => {
    // We can use removeFriend to delete the request too, or create a specific decline action
    // For now, let's assume removeFriend handles cleaning up requests (which it does in actions.ts)
    startTransition(async () => {
      const res = await removeFriend(targetUserId);
      if (res.success) {
        toast.info("Request declined");
        setLocalStatus((prev) => ({
          ...prev,
          hasReceivedRequest: false,
          receivedRequestId: null,
        }));
        setShowRequests(false);
      } else {
        toast.error(res.error || "Failed to decline request");
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {localStatus.isFriend ? (
          <Button
            variant="secondary"
            disabled
            className="gap-2 bg-green-500/10 text-green-600 border-green-500/20 opacity-100"
          >
            <IconCheck className="size-4" />
            Friend
          </Button>
        ) : localStatus.hasSentRequest ? (
          <Button variant="secondary" disabled className="gap-2 opacity-70">
            <IconClock className="size-4" />
            Pending
          </Button>
        ) : (
          <Button
            onClick={handleAddFriend}
            disabled={isPending}
            className="gap-2 shadow-lg shadow-primary/20"
          >
            {isPending ? (
              <IconLoader2 className="size-4 animate-spin" />
            ) : (
              <IconUserPlus className="size-4" />
            )}
            Add Friend
          </Button>
        )}

        {localStatus.hasReceivedRequest && (
          <Button
            variant="outline"
            onClick={() => setShowRequests(!showRequests)}
            className={cn(
              "gap-2 border-primary/20",
              showRequests && "bg-primary/5 border-primary"
            )}
          >
            Requests
            {showRequests ? (
              <IconChevronUp className="size-4" />
            ) : (
              <IconChevronDown className="size-4" />
            )}
          </Button>
        )}
      </div>

      {showRequests && localStatus.hasReceivedRequest && (
        <div className="bg-muted/50 border rounded-2xl p-4 mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <p className="text-sm font-medium mb-3">
            {targetUserName} sent you a friend request
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleAccept}
              disabled={isPending}
              className="gap-2 flex-1"
            >
              <IconUserCheck className="size-4" />
              Accept
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDecline}
              disabled={isPending}
              className="gap-2 flex-1 text-destructive hover:bg-destructive/10"
            >
              <IconUserX className="size-4" />
              Decline
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
