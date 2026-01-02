"use client";

import {
  useState,
  useTransition,
  useOptimistic,
  useRef,
  useEffect,
  useMemo,
} from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UsernameDisplay } from "@/components/cosmetics/UsernameDisplay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  IconSend,
  IconLoader2,
  IconChevronLeft,
  IconCheck,
  IconChecks,
} from "@tabler/icons-react";
import { sendMessage } from "../actions";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export interface User {
  id: string;
  name: string | null;
  image: string | null;
  usernameEffect?: string | null;
}

export interface Message {
  id: string;
  content: string;
  createdAt: Date;
  senderId: string;
  sender: User;
}

export interface Conversation {
  id: string;
  members: {
    userId: string;
    lastReadAt: Date;
    user: User;
  }[];
  messages: Message[];
}

interface ChatWindowProps {
  initialConversation: Conversation;
  currentUser: User;
  isGroupChat?: boolean;
  title?: string;
  image?: string | null;
}

export function ChatWindow({
  initialConversation,
  currentUser,
  isGroupChat = false,
  title,
  image,
}: ChatWindowProps) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const receiveAudioRef = useRef<HTMLAudioElement | null>(null);
  const sendAudioRef = useRef<HTMLAudioElement | null>(null);

  const messages = useMemo(
    () => initialConversation.messages || [],
    [initialConversation.messages]
  );

  const lastMessageIdRef = useRef<string | null>(
    messages[messages.length - 1]?.id || null
  );

  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state, newMessage: Message) => [...state, newMessage]
  );

  const otherMember = initialConversation.members.find(
    (m) => m.userId !== currentUser.id
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [optimisticMessages]);

  useEffect(() => {
    // Basic polling for real-time feel
    const interval = setInterval(() => {
      router.refresh();
    }, 8000);

    return () => clearInterval(interval);
  }, [router]);

  // Handle sound ping
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (
      lastMsg &&
      lastMsg.id !== lastMessageIdRef.current &&
      lastMsg.senderId !== currentUser.id
    ) {
      receiveAudioRef.current?.play().catch(() => {});
      lastMessageIdRef.current = lastMsg.id;
    }
  }, [messages, currentUser.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isPending) return;

    const messageContent = content;
    setContent("");

    startTransition(async () => {
      const optimisticMsg: Message = {
        id: Math.random().toString(),
        content: messageContent,
        createdAt: new Date(),
        senderId: currentUser.id,
        sender: {
          id: currentUser.id,
          name: currentUser.name,
          image: currentUser.image,
        },
      };

      addOptimisticMessage(optimisticMsg);
      sendAudioRef.current?.play().catch(() => {});

      const res = await sendMessage(initialConversation.id, messageContent);
      if (!res.success) {
        // Error handling
      }
    });
  };

  return (
    <Card
      className={cn(
        "flex-1 flex flex-col border-none shadow-none bg-background overflow-hidden rounded-none h-full",
        !isGroupChat && "md:h-[calc(100vh-var(--spacing-40))]"
      )}
    >
      <CardHeader className="p-4 border-b flex flex-row items-center gap-4 bg-muted/30">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/dashboard/social?tab=chats")}
        >
          <IconChevronLeft className="size-5" />
        </Button>
        {!isGroupChat && otherMember ? (
          <Link
            href={`/dashboard/user/${otherMember.userId}`}
            className="flex items-center gap-4 hover:opacity-90 transition-opacity"
          >
            <Avatar className="size-10 border-2 border-primary/20">
              <AvatarImage src={image || otherMember?.user.image || ""} />
              <AvatarFallback>
                {(title || otherMember?.user.name)?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <UsernameDisplay
                  name={title || otherMember?.user.name || "User"}
                  effect={otherMember?.user.usernameEffect}
                  className="font-bold text-lg leading-tight hover:underline"
                />
              </div>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-green-500 animate-pulse" />
                Online
              </p>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-4">
            {/* Note: Group chat avatar logic might differ, keeping simple for now but using AvatarWithBorder if possible */}
            <Avatar className="size-10 border-2 border-primary/20">
              <AvatarImage src={image || otherMember?.user.image || ""} />
              <AvatarFallback>
                {(title || otherMember?.user.name)?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <UsernameDisplay
                  name={title || otherMember?.user.name || "User"}
                  effect={otherMember?.user.usernameEffect}
                  className="font-bold text-lg leading-tight"
                />
                {isGroupChat && (
                  <span className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[9px] font-bold uppercase tracking-wider border border-primary/20">
                    Study Group
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-green-500 animate-pulse" />
                {isGroupChat ? "Group Active" : "Online"}
              </p>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-muted">
        {optimisticMessages.map((msg) => {
          const isMe = msg.senderId === currentUser.id;
          const isRead =
            otherMember &&
            new Date(otherMember.lastReadAt) >= new Date(msg.createdAt);

          return (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col max-w-[75%] transition-all animate-in fade-in slide-in-from-bottom-2",
                isMe ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div
                className={cn(
                  "px-4 py-2 rounded-2xl text-sm wrap-break-word",
                  isMe
                    ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm"
                    : "bg-muted text-foreground rounded-tl-none border shadow-sm"
                )}
              >
                {msg.content}
              </div>
              <div className={cn("flex items-center gap-1.5 px-1 mt-1")}>
                <span
                  className={cn(
                    "text-[10px] font-medium uppercase text-muted-foreground"
                  )}
                >
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                {isMe && (
                  <span className={cn("text-primary")}>
                    {isRead ? (
                      <IconChecks className="size-3.5" title="Read" />
                    ) : (
                      <IconCheck className="size-3.5" title="Sent" />
                    )}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </CardContent>

      <CardFooter className="p-4 bg-muted/30 border-t items-center gap-3">
        <form onSubmit={handleSend} className="flex-1 flex gap-2">
          <Input
            placeholder="Type a message..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="rounded-xl border-border/50 bg-background focus-visible:ring-primary h-12"
          />
          <Button
            type="submit"
            size="icon"
            className="size-12 rounded-xl shrink-0"
            disabled={!content.trim() || isPending}
          >
            {isPending ? (
              <IconLoader2 className="size-4 animate-spin" />
            ) : (
              <IconSend className="size-5" />
            )}
          </Button>
        </form>
      </CardFooter>
      <audio ref={receiveAudioRef} src="/sounds/receive.mp3" preload="auto" />
      <audio ref={sendAudioRef} src="/sounds/send.mp3" preload="auto" />
    </Card>
  );
}
