"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createPost } from "@/app/data/forum/actions";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type ReplyFormProps = {
  threadId: string;
  parentId?: string;
  onSuccess?: () => void;
};

export function ReplyForm({ threadId, parentId, onSuccess }: ReplyFormProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const session = authClient.useSession();
  const user = session.data?.user;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (!user) {
      toast.error("You must be logged in to reply");
      return;
    }

    if (!content.trim()) {
      toast.error("Reply cannot be empty");
      return;
    }

    setLoading(true);

    try {
      await createPost(threadId, content, parentId);
      setContent("");
      toast.success("Reply posted successfully!");
      onSuccess?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to post reply");
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <div className="text-center p-6 bg-muted rounded-lg">
        <p className="text-muted-foreground mb-3">
          You must be logged in to reply to this thread.
        </p>
        <Button asChild>
          <a href="/sign-in">Sign In</a>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your reply..."
        rows={4}
        disabled={loading}
        className="resize-none"
      />
      <div className="flex justify-end gap-3">
        {onSuccess && (
          <Button
            type="button"
            variant="outline"
            onClick={onSuccess}
            disabled={loading}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? "Posting..." : "Post Reply"}
        </Button>
      </div>
    </form>
  );
}