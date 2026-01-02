"use client";

import { CardContent } from "@/components/ui/card";
import { UserAvatarWithBorder } from "@/components/cosmetics/UserAvatarWithBorder";
import {
  IconMessage,
  IconPlus,
  IconSearch,
  IconLoader2,
} from "@tabler/icons-react";
import { useState, useTransition, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getOrCreateConversation } from "../actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { UserBanner } from "@/components/cosmetics/UserBanner";

interface Friend {
  id: string;
  friend: {
    id: string;
    name: string | null;
    image: string | null;
    equippedBorderUrl?: string | null;
  };
}

interface Conversation {
  id: string;
  hasUnread?: boolean;
  isGroup?: boolean;
  name?: string | null;
  image?: string | null;
  studyGroupId?: string | null;
  studyGroup?: {
    id: string;
    name: string;
    image: string | null;
  } | null;
  members: {
    userId: string;
    user: {
      id: string;
      name: string | null;
      image: string | null;
      equippedBannerId?: string | null;
      equippedBorderId?: string | null;
      equippedBorderUrl?: string | null;
      equippedBadgeIds?: string[];
      inventory?: {
        item: {
          id: string;
          imageUrl: string;
          type: string;
        };
      }[];
    };
  }[];
  messages: {
    content: string;
    createdAt: Date;
  }[];
}

interface ChatListProps {
  friends: Friend[];
  initialConversations: Conversation[];
  currentUserId: string;
}

export function ChatList({
  friends,
  initialConversations,
  currentUserId,
}: ChatListProps) {
  console.log("[ChatList] currentUserId:", currentUserId);
  if (initialConversations.length > 0) {
    console.log(
      "[ChatList] first conversation members:",
      initialConversations[0].members.map((m) => ({
        id: m.user.id,
        name: m.user.name,
      }))
    );
  }
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // eslint-disable-next-line
    setIsMounted(true);
  }, []);

  const filteredFriends = friends.filter((f) =>
    f.friend.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStartChat = (friendId: string) => {
    setLoadingId(friendId);
    startTransition(async () => {
      const res = await getOrCreateConversation(friendId);
      if (res.success) {
        toast.info("Conversation opened");
        setOpen(false);
        router.push(`/dashboard/social/chat/${res.conversationId}`);
      } else {
        toast.error(res.error || "Failed to start chat");
      }
      setLoadingId(null);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Conversations</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <IconPlus className="size-4" />
              New Chat
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Start a New Chat</DialogTitle>
              <DialogDescription>Select a friend to message.</DialogDescription>
            </DialogHeader>
            <div className="relative my-4">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search friends..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
              {filteredFriends.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatarWithBorder
                      src={f.friend?.image || ""}
                      alt={f.friend?.name || "Friend"}
                      borderUrl={f.friend?.equippedBorderUrl}
                      className="size-10"
                      fallback={f.friend?.name?.charAt(0) || "?"}
                    />
                    <span className="font-medium">
                      {f.friend?.name || "Unknown"}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (f.friend?.id) {
                        handleStartChat(f.friend.id);
                      }
                    }}
                    disabled={
                      isPending ||
                      (f.friend?.id ? loadingId === f.friend.id : false)
                    }
                  >
                    {f.friend?.id && loadingId === f.friend.id ? (
                      <IconLoader2 className="size-4 animate-spin" />
                    ) : (
                      <IconMessage className="size-4" />
                    )}
                  </Button>
                </div>
              ))}
              {filteredFriends.length === 0 && (
                <p className="text-center py-8 text-sm text-muted-foreground">
                  {friends.length === 0
                    ? "You don't have any friends yet."
                    : "No friends found matching your search."}
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {initialConversations.map((conv) => {
          const participant = conv.members.find(
            (m) => m.userId !== currentUserId
          )?.user;
          const lastMessage = conv.messages[0];

          // Extract banner from participant's inventory using the equippedBannerId
          const bannerUrl =
            !conv.isGroup && participant?.equippedBannerId
              ? participant.inventory?.find(
                  (i) => i.item.id === participant.equippedBannerId
                )?.item.imageUrl || null
              : null;

          return (
            <div
              key={conv.id}
              className="cursor-pointer transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full"
              onClick={() => {
                if (
                  conv.isGroup &&
                  (conv.studyGroupId || conv.studyGroup?.id)
                ) {
                  router.push(
                    `/dashboard/social/group/${
                      conv.studyGroupId || conv.studyGroup?.id
                    }/chat`
                  );
                } else {
                  router.push(`/dashboard/social/chat/${conv.id}`);
                }
              }}
            >
              <UserBanner
                bannerUrl={bannerUrl}
                opacity={0.9}
                className={cn(
                  "rounded-2xl border transition-all duration-300 group overflow-hidden min-h-[110px] flex flex-col justify-center",
                  bannerUrl
                    ? "border-primary/30 shadow-lg shadow-primary/10"
                    : "border-border bg-card shadow-sm hover:bg-muted/50"
                )}
              >
                <CardContent className="p-5 flex items-center gap-5 relative z-10 w-full">
                  <div className="relative">
                    <UserAvatarWithBorder
                      src={
                        (conv.isGroup
                          ? conv.image || conv.studyGroup?.image
                          : participant?.image) || ""
                      }
                      alt={
                        (conv.isGroup
                          ? conv.name || conv.studyGroup?.name
                          : participant?.name) || "U"
                      }
                      borderUrl={
                        !conv.isGroup ? participant?.equippedBorderUrl : null
                      }
                      className="size-14 border-2 border-primary/10 transition-transform group-hover:scale-110"
                      fallback={(conv.isGroup
                        ? conv.name || conv.studyGroup?.name
                        : participant?.name || "U"
                      )?.charAt(0)}
                    />
                    {conv.hasUnread && (
                      <div className="absolute -top-0.5 -right-0.5 size-3.5 bg-red-500 border-2 border-background rounded-full animate-bounce shadow-sm" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3
                          className={cn(
                            "font-semibold truncate",
                            conv.hasUnread
                              ? "text-foreground"
                              : "text-muted-foreground",
                            bannerUrl && "text-white drop-shadow-md"
                          )}
                        >
                          {conv.isGroup
                            ? conv.name || conv.studyGroup?.name || "Group Chat"
                            : participant?.name || "Unknown User"}
                        </h3>
                        {conv.isGroup && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider border border-primary/20">
                            Group
                          </span>
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-[10px] uppercase font-semibold tracking-wider",
                          bannerUrl ? "text-white/80" : "text-muted-foreground"
                        )}
                      >
                        {isMounted && lastMessage
                          ? new Date(lastMessage.createdAt).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" }
                            )
                          : ""}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "text-sm truncate font-medium",
                        conv.hasUnread
                          ? "text-foreground"
                          : "text-muted-foreground/70",
                        bannerUrl && "text-white/90"
                      )}
                    >
                      {lastMessage ? lastMessage.content : "No messages yet"}
                    </p>
                  </div>
                </CardContent>
              </UserBanner>
            </div>
          );
        })}

        {initialConversations.length === 0 && (
          <div className="py-16 text-center bg-muted/20 rounded-xl border-2 border-dashed">
            <IconMessage className="size-12 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground font-medium">
              No conversations yet.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Start a new chat to see it here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
