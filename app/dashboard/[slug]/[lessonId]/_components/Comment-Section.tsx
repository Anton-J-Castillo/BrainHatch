"use client";

import { useState } from "react";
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
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import {
  MessageSquare,
  Reply,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Pin,
  PinOff,
} from "lucide-react";
import {
  createComment,
  deleteComment,
  toggleLikeComment,
  toggleDislikeComment,
  togglePinComment,
} from "../actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { UserAvatarWithBorder } from "@/components/cosmetics/UserAvatarWithBorder";
import { UserBadge } from "@/components/cosmetics/UserBadge";

interface Comment {
  id: string;
  content: string;
  isPinned: boolean;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    image: string | null;
    email: string | null;
    role?: string | null;
    equippedBadges?: Array<{ imageUrl: string; badgeText: string | null; badgeIcon: string | null }>;
    equippedBorder?: string | null;
  };
  replies?: Comment[];
  _count: {
    likes: number;
    dislikes: number;
  };
  likes?: { userId: string }[];
  dislikes?: { userId: string }[];
}

interface CommentSectionProps {
  lessonId: string;
  comments: Comment[];
  currentUserId: string;
  isAdmin: boolean;
  isCreator: boolean;
}

export function CommentSection({
  lessonId,
  comments,
  currentUserId,
  isAdmin,
  isCreator,
}: CommentSectionProps) {
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      await createComment(lessonId, newComment);
      setNewComment("");
      toast.success("Comment posted!");
    } catch {
      toast.error("Failed to post comment");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="size-5" />
        <h2 className="text-2xl font-bold">Discussion</h2>
        <span className="text-muted-foreground">({comments.length})</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          placeholder="Ask a question or share your thoughts..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          rows={3}
        />
        <Button type="submit" disabled={isSubmitting || !newComment.trim()}>
          {isSubmitting ? "Posting..." : "Post Comment"}
        </Button>
      </form>

      <div className="space-y-6">
        {comments.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No comments yet. Be the first to ask a question!
          </p>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              lessonId={lessonId}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
              isCreator={isCreator}
            />
          ))
        )}
      </div>
    </div>
  );
}

function CommentItem({
  comment,
  lessonId,
  currentUserId,
  isAdmin,
  isCreator,
  isReply = false,
}: {
  comment: Comment;
  lessonId: string;
  currentUserId: string;
  isAdmin: boolean;
  isCreator: boolean;
  isReply?: boolean;
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canDelete = isAdmin || isCreator || comment.user.id === currentUserId;
  const canModerate = isAdmin || isCreator;
  const hasLiked = comment.likes?.some((l) => l.userId === currentUserId);
  const hasDisliked = comment.dislikes?.some((d) => d.userId === currentUserId);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyContent.trim()) return;

    setIsSubmitting(true);
    try {
      await createComment(lessonId, replyContent, comment.id);
      setReplyContent("");
      setShowReplyForm(false);
      toast.success("Reply posted!");
    } catch {
      toast.error("Failed to post reply");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteComment(comment.id);
      toast.success("Comment deleted");
    } catch {
      toast.error("Failed to delete comment");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleLike() {
    try {
      await toggleLikeComment(comment.id);
    } catch {
      toast.error("Failed to like comment");
    }
  }

  async function handleDislike() {
    try {
      await toggleDislikeComment(comment.id);
    } catch {
      toast.error("Failed to dislike comment");
    }
  }

  async function handleTogglePin() {
    try {
      await togglePinComment(comment.id);
      toast.success(comment.isPinned ? "Comment unpinned" : "Comment pinned");
    } catch {
      toast.error("Failed to update pin status");
    }
  }

  return (
    <div
      className={cn(
        "space-y-3 transition-colors duration-200 p-4 rounded-xl",
        isReply
          ? "ml-12 border-l-2 border-muted/30"
          : "bg-card/50 border border-border/50",
        comment.isPinned && "bg-primary/5 border-primary/20"
      )}
    >
      <div className="flex gap-3">
        <Link href={`/dashboard/user/${comment.user.id}`}>
          <UserAvatarWithBorder
            src={comment.user.image || undefined}
            alt={comment.user.name || "User"}
            borderUrl={comment.user.equippedBorder || null}
            className="size-8 hover:opacity-80 transition-opacity"
            fallback={comment.user.name?.[0]?.toUpperCase() || "U"}
          />
        </Link>

        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={`/dashboard/user/${comment.user.id}`}
                className="font-semibold text-sm hover:underline hover:text-primary transition-colors"
              >
                {comment.user.name ||
                  comment.user.email?.split("@")[0] ||
                  "Anonymous"}
              </Link>
              {comment.user.equippedBadges && comment.user.equippedBadges.length > 0 && (
                <div className="flex gap-1 items-center">
                  {comment.user.equippedBadges.map((badge, idx) => (
                    <UserBadge
                      key={idx}
                      badgeUrl={badge.imageUrl}
                      badgeText={badge.badgeText || undefined}
                      badgeIcon={badge.badgeIcon || null}
                      className="scale-75"
                    />
                  ))}
                </div>
              )}
              {comment.user.role === "admin" && (
                <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold text-white bg-primary rounded uppercase tracking-wider">
                  Staff
                </span>
              )}
              {comment.isPinned && (
                <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-bold text-primary uppercase tracking-wider">
                  <Pin className="size-3 fill-current" />
                  Pinned
                </span>
              )}
              <span className="text-[10px] text-muted-foreground uppercase tracking-tight">
                {formatDistanceToNow(new Date(comment.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>

            {canModerate && !isReply && (
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 px-2 text-muted-foreground hover:text-primary",
                  comment.isPinned && "text-primary"
                )}
                onClick={handleTogglePin}
              >
                {comment.isPinned ? (
                  <PinOff className="size-3.5" />
                ) : (
                  <Pin className="size-3.5" />
                )}
              </Button>
            )}
          </div>

          <p className="text-sm leading-relaxed">{comment.content}</p>

          <div className="flex items-center gap-4">
            <div className="flex items-center border rounded-full bg-muted/30 hover:bg-muted/50 transition-colors overflow-hidden h-8">
              <button
                onClick={handleLike}
                className={cn(
                  "flex items-center gap-1 px-3 h-full transition-colors",
                  hasLiked
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground"
                )}
              >
                <ThumbsUp
                  className={cn("size-3.5", hasLiked && "fill-current")}
                />
                <span className="text-xs font-medium">
                  {comment._count.likes}
                </span>
              </button>
              <div className="w-px h-3 bg-border" />
              <button
                onClick={handleDislike}
                className={cn(
                  "flex items-center gap-1 px-3 h-full transition-colors",
                  hasDisliked
                    ? "text-destructive bg-destructive/10"
                    : "text-muted-foreground"
                )}
              >
                <ThumbsDown
                  className={cn("size-3.5", hasDisliked && "fill-current")}
                />
                <span className="text-xs font-medium">
                  {comment._count.dislikes}
                </span>
              </button>
            </div>

            {!isReply && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-muted-foreground hover:text-foreground"
                onClick={() => setShowReplyForm(!showReplyForm)}
              >
                <Reply className="size-3.5 mr-1.5" />
                Reply
              </Button>
            )}

            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-muted-foreground hover:text-destructive"
                    disabled={isDeleting}
                  >
                    <Trash2 className="size-3.5 mr-1.5" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Comment</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this comment? This action
                      cannot be undone.
                      {comment.replies && comment.replies.length > 0 && (
                        <span className="block mt-2 font-semibold text-destructive">
                          Warning: This will also delete{" "}
                          {comment.replies.length}{" "}
                          {comment.replies.length === 1 ? "reply" : "replies"}.
                        </span>
                      )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>

          {showReplyForm && (
            <form
              onSubmit={handleReply}
              className="space-y-2 mt-4 bg-muted/20 p-3 rounded-lg border border-border/50"
            >
              <Textarea
                placeholder="Write a reply..."
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                rows={2}
                className="bg-background"
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting || !replyContent.trim()}
                >
                  {isSubmitting ? "Posting..." : "Reply"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowReplyForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="space-y-3 mt-4">
        {comment.replies?.map((reply) => (
          <CommentItem
            key={reply.id}
            comment={reply}
            lessonId={lessonId}
            currentUserId={currentUserId}
            isAdmin={isAdmin}
            isCreator={isCreator}
            isReply
          />
        ))}
      </div>
    </div>
  );
}
