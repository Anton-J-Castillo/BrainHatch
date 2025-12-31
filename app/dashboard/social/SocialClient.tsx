"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  IconUserPlus,
  IconUsers,
  IconMessage,
  IconSchool,
  IconX,
} from "@tabler/icons-react";
import { FriendsList } from "./_components/FriendsList";
import { ChatList } from "./_components/ChatList";
import { StudyGroups } from "./_components/StudyGroups";
import { UserSearch } from "./_components/UserSearch";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";

interface Friend {
  id: string;
  friend: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface IncomingRequest {
  id: string;
  sender: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface GroupPermissions {
  kick: boolean;
  manageRoles: boolean;
  editGroup: boolean;
}

interface GroupRole {
  id: string;
  name: string;
  order: number;
  permissions: GroupPermissions;
}

interface StudyGroup {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  members: {
    user: {
      id: string;
      name: string | null;
      image: string | null;
    };
  }[];
  roles: GroupRole[];
}

interface Conversation {
  id: string;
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

interface SocialClientProps {
  socialData: {
    friends: Friend[];
    incomingRequests: IncomingRequest[];
    sentRequests: unknown[];
    conversations: Conversation[];
    studyGroups: StudyGroup[];
  } | null;
  publicGroups: StudyGroup[];
  currentUserId: string;
}

export function SocialClient({
  socialData,
  publicGroups,
  currentUserId,
}: SocialClientProps) {
  const [showSearch, setShowSearch] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "friends"
  );

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    router.replace(`/dashboard/social?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    // Polling for live unread updates on the dashboard
    const interval = setInterval(() => {
      router.refresh();
    }, 15000);

    return () => clearInterval(interval);
  }, [router]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Social
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xs sm:max-w-none">
            Connect with friends, chat, and join study groups.
          </p>
        </div>
        <Button
          onClick={() => setShowSearch(!showSearch)}
          variant={showSearch ? "secondary" : "default"}
          className="gap-2 w-full sm:w-auto"
        >
          {showSearch ? (
            <IconX className="size-4" />
          ) : (
            <IconUserPlus className="size-4" />
          )}
          {showSearch ? "Close Search" : "Add Friends"}
        </Button>
      </div>

      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            <Card className="border-2 border-primary/20 shadow-xl overflow-hidden bg-card/50 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Find New Friends</h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowSearch(false)}
                  >
                    <IconX className="size-5" />
                  </Button>
                </div>
                <UserSearch />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <div className="w-full overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          <TabsList className="inline-flex h-auto p-0 bg-transparent border-none gap-2 sm:gap-4 rounded-xl flex-nowrap min-w-max">
            <TabsTrigger
              value="friends"
              className="flex items-center gap-2 py-2.5 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
            >
              <IconUsers className="size-4" />
              Friends
              {socialData?.incomingRequests?.length ? (
                <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                  {socialData.incomingRequests.length}
                </span>
              ) : null}
            </TabsTrigger>
            <TabsTrigger
              value="chats"
              className="flex items-center gap-2 py-2.5 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
            >
              <IconMessage className="size-4" />
              Conversations
            </TabsTrigger>
            <TabsTrigger
              value="groups"
              className="flex items-center gap-2 py-2.5 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
            >
              <IconSchool className="size-4" />
              Study Groups
            </TabsTrigger>
          </TabsList>
        </div>
        <Separator className="mt-4" />

        <div className="mt-8">
          <TabsContent value="friends" className="focus-visible:outline-none">
            <FriendsList
              initialFriends={socialData?.friends || []}
              incomingRequests={socialData?.incomingRequests || []}
            />
          </TabsContent>
          <TabsContent value="chats" className="focus-visible:outline-none">
            <ChatList
              friends={socialData?.friends || []}
              initialConversations={socialData?.conversations || []}
              currentUserId={currentUserId}
            />
          </TabsContent>
          <TabsContent value="groups" className="focus-visible:outline-none">
            <StudyGroups
              initialGroups={socialData?.studyGroups || []}
              publicGroups={publicGroups}
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
