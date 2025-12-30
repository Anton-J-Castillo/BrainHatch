"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, Check, Trash2, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "@/app/actions/notifications";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type:
    | "COMMENT_REPLY"
    | "FORUM_REPLY"
    | "GLOBAL_ANNOUNCEMENT"
    | "TUTORING_UPDATE"
    | "CREATOR_APPLICATION";
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  createdAt: Date;
}

export function NotificationBell({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await getNotifications(userId);
      setNotifications(data);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  }, [userId]);

  useEffect(() => {
    const init = async () => {
      await fetchNotifications();
    };
    init();

    // SSE for real-time updates
    const eventSource = new EventSource("/api/notifications/stream");

    eventSource.onopen = () => {
      console.log("[SSE] Connection established");
    };

    eventSource.onmessage = (event) => {
      try {
        const rawData = JSON.parse(event.data);
        const newNotification: Notification = {
          ...rawData,
          createdAt: new Date(rawData.createdAt),
        };

        setNotifications((prev) => {
          // Check if notification already exists to avoid duplicates
          if (prev.some((n) => n.id === newNotification.id)) return prev;

          // Add new notification to the top
          const updated = [newNotification, ...prev];

          // Optional: sound or toast for new notification
          if (!newNotification.read) {
            toast.info(newNotification.title, {
              description: newNotification.message,
            });
          }

          return updated;
        });
      } catch (error) {
        console.error("Error parsing notification event", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("SSE Connection Error", error);
      toast.error(
        "Real-time notifications disconnected. Falling back to polling."
      );
      eventSource.close();
      // Fallback: poll if SSE fails
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    };

    return () => {
      eventSource.close();
    };
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function handleMarkAsRead(id: string) {
    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    try {
      await markNotificationAsRead(id);
    } catch {
      toast.error("Failed to mark as read");
      fetchNotifications(); // Revert on error
    }
  }

  async function handleMarkAllAsRead() {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await markAllNotificationsAsRead(userId);
      toast.success("All marked as read");
    } catch {
      toast.error("Failed to mark all as read");
      fetchNotifications();
    }
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    e.preventDefault();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    try {
      await deleteNotification(id);
      toast.success("Notification deleted");
    } catch {
      toast.error("Failed to delete");
      fetchNotifications();
    }
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 size-2 bg-red-500 rounded-full animate-pulse" />
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h4 className="font-semibold">Notifications</h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-auto py-1"
              onClick={(e) => {
                e.preventDefault();
                handleMarkAllAsRead();
              }}
            >
              <CheckCheck className="size-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              No notifications yet.
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "p-4 hover:bg-muted/50 transition-colors relative group",
                    !notification.read && "bg-muted/20"
                  )}
                >
                  <div className="flex gap-3">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-sm font-medium leading-none",
                            !notification.read && "text-primary"
                          )}
                        >
                          {notification.title}
                        </p>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(
                            new Date(notification.createdAt),
                            {
                              addSuffix: true,
                            }
                          )}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {notification.message}
                      </p>

                      <div className="flex items-center gap-2 mt-2">
                        {notification.link && (
                          <Link
                            href={notification.link}
                            className="text-xs text-primary hover:underline"
                            onClick={() => {
                              setIsOpen(false);
                              if (!notification.read)
                                handleMarkAsRead(notification.id);
                            }}
                          >
                            View
                          </Link>
                        )}
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 ml-auto"
                            onClick={(e) => {
                              e.preventDefault();
                              handleMarkAsRead(notification.id);
                            }}
                            title="Mark as read"
                          >
                            <Check className="size-3" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => handleDelete(notification.id, e)}
                          title="Delete"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
