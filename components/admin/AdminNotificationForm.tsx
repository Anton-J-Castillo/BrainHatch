"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createGlobalNotification } from "@/app/actions/notifications";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";

import { cn } from "@/lib/utils";

export function AdminNotificationForm({ className }: { className?: string }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setIsSubmitting(true);
    try {
      await createGlobalNotification(message, title);
      toast.success("Global notification sent!");
      setTitle("");
      setMessage("");
    } catch {
      toast.error("Failed to send notification");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={cn(
        "max-w-md p-6 border rounded-lg shadow-sm bg-card",
        className
      )}
    >
      <h3 className="text-lg font-semibold mb-4">Send Global Notification</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Title</label>
          <Input
            placeholder="Announcement Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Message</label>
          <Textarea
            placeholder="Write your message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="mr-2 size-4" />
              Send to All Users
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
