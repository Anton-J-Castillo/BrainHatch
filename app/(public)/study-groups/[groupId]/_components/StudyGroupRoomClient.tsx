"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  IconChevronLeft,
  IconMessage,
  IconHome,
  IconVideo,
  IconSettings,
  IconUsers,
  IconLock,
  IconWorld,
  IconExternalLink,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ChatWindow,
  type Conversation,
  type User as ChatUser,
} from "@/app/dashboard/social/_components/ChatWindow";
import GroupHomeClient from "@/app/dashboard/social/group/[groupId]/_components/GroupHomeClient";
import GroupSettingsClient from "@/app/dashboard/social/group/[groupId]/settings/_components/GroupSettingsClient";

interface StudyGroupRoomClientProps {
  group: any;
  messages: any[];
  currentUser: ChatUser;
  initialTab?: string;
}

export function StudyGroupRoomClient({
  group,
  messages,
  currentUser,
  initialTab = "chat",
}: StudyGroupRoomClientProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const router = useRouter();
  const isCreator = group.creatorId === currentUser.id;

  const initialConversation = group.conversation
    ? {
        ...group.conversation,
        messages: messages || [],
      }
    : null;

  return (
    <div className="py-4 space-y-4 max-w-7xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      {/* Top Header of the Study Group (NO sidebars!) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-border/80 bg-card/70 backdrop-blur-xs shadow-xs shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/study-groups">
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-lg hover:bg-muted shrink-0"
              title="Back to Study Groups"
            >
              <IconChevronLeft className="size-5" />
            </Button>
          </Link>

          <Avatar className="size-10 rounded-xl border border-border shrink-0">
            <AvatarImage src={group.image || ""} />
            <AvatarFallback className="rounded-xl font-bold bg-primary/10 text-primary text-sm">
              {group.name?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold truncate">
                {group.name}
              </h1>
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 gap-1">
                {group.isPublic ? (
                  <>
                    <IconWorld className="size-2.5 text-emerald-500" />
                    <span>Public</span>
                  </>
                ) : (
                  <>
                    <IconLock className="size-2.5 text-amber-500" />
                    <span>Private</span>
                  </>
                )}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <IconUsers className="size-3" />
              <span>{group.members?.length || 0} members</span>
            </p>
          </div>
        </div>

        {/* Clean Top Navigation Tabs (Chat, Overview, Video, Settings) */}
        <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-xl border border-border/50 self-stretch sm:self-auto justify-around sm:justify-start">
          <button
            type="button"
            onClick={() => setActiveTab("chat")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeTab === "chat"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <IconMessage className="size-3.5 text-primary" />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeTab === "overview"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <IconHome className="size-3.5 text-indigo-500" />
            <span>Overview & Resources</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("video")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeTab === "video"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <IconVideo className="size-3.5 text-blue-500" />
            <span>Video Call</span>
          </button>

          {isCreator && (
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeTab === "settings"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <IconSettings className="size-3.5 text-amber-500" />
              <span>Management</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Room View Area */}
      <div className="flex-1 overflow-hidden rounded-xl border border-border/70 bg-card/60 backdrop-blur-xs flex flex-col">
        {activeTab === "chat" && initialConversation && (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <ChatWindow
              initialConversation={initialConversation as unknown as Conversation}
              currentUser={currentUser}
              isGroupChat={true}
              title={group.name}
              image={group.image}
            />
          </div>
        )}

        {activeTab === "overview" && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <GroupHomeClient group={group} />
          </div>
        )}

        {activeTab === "video" && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
            <div className="size-20 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <IconVideo className="size-10" />
            </div>

            <div className="max-w-md space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">Study Group Video Call</h2>
              <p className="text-sm text-muted-foreground">
                Collaborate in real-time with your study group members over video, voice, and screen share.
              </p>
            </div>

            {group.zoomLink ? (
              <div className="flex flex-col gap-3 w-full max-w-sm">
                <Button size="lg" className="gap-2 text-base font-semibold" asChild>
                  <a href={group.zoomLink} target="_blank" rel="noopener noreferrer">
                    <span>Launch Meeting Room</span>
                    <IconExternalLink className="size-4" />
                  </a>
                </Button>
                <p className="text-xs text-muted-foreground truncate">
                  External link: {group.zoomLink}
                </p>
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-dashed bg-muted/30 text-muted-foreground text-center max-w-sm space-y-3">
                <p className="text-xs">
                  No meeting or Zoom link configured for this group yet.
                </p>
                {isCreator && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab("settings")}
                  >
                    Add Meeting Link in Settings
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "settings" && isCreator && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <GroupSettingsClient
              group={group}
              roles={group.roles || []}
            />
          </div>
        )}
      </div>
    </div>
  );
}
