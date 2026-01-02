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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserBadge, type BadgeConfig } from "@/components/cosmetics/UserBadge";
import { UserBanner } from "@/components/cosmetics/UserBanner";
import { UsernameDisplay } from "@/components/cosmetics/UsernameDisplay";

interface Comment {
  id: string;
  content: string;
  isPinned: boolean;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    image: string | null;
    role?: string | null;
    equippedBadges?: Array<{
      imageUrl: string;
      badgeText: string | null;
      badgeIcon: string | null;
      badgeConfig?: BadgeConfig;
    }>;
    equippedBorder?: string | null;
    equippedBannerUrl?: string | null;
    usernameEffect: string | null;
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
    <UserBanner
      bannerUrl={!isReply ? comment.user.equippedBannerUrl : null}
      className={cn(
        "space-y-3 transition-colors duration-200 p-4 rounded-xl",
        isReply
          ? "ml-12 border-l-2 border-muted/30"
          : "border border-border/50",
        comment.isPinned && "bg-primary/5 border-primary/20"
      )}
      opacity={0.3}
    >
      <div className="flex gap-3 relative z-10">
        <Link href={`/dashboard/user/${comment.user.id}`}>
          <Avatar className="size-8 hover:opacity-80 transition-opacity">
            <AvatarImage
              src={comment.user.image || undefined}
              alt={comment.user.name || "User"}
            />
            <AvatarFallback>
              {comment.user.name?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="flex-1 space-y-4">
          <div className="space-y-2">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
              <Link
                href={`/dashboard/user/${comment.user.id}`}
                className={cn(
                  "text-sm font-black tracking-tight transition-colors truncate",
                  !isReply && comment.user.equippedBannerUrl
                    ? "text-white drop-shadow-md"
                    : "hover:text-primary"
                )}
              >
                <UsernameDisplay
                  name={comment.user.name || "User"}
                  effect={comment.user.usernameEffect}
                />
              </Link>
              <div className="flex flex-wrap items-center gap-1.5">
                {comment.user.equippedBadges &&
                  comment.user.equippedBadges.length > 0 &&
                  comment.user.equippedBadges.map((badge, idx) => (
                    <UserBadge
                      key={idx}
                      badgeUrl={badge.imageUrl}
                      badgeText={badge.badgeText || undefined}
                      badgeIcon={badge.badgeIcon || null}
                      badgeConfig={badge.badgeConfig}
                      className={cn(idx > 0 && "hidden md:inline-flex")}
                    />
                  ))}
                <span
                  className={cn(
                    "text-[10px] uppercase tracking-widest font-black opacity-30",
                    !isReply &&
                      comment.user.equippedBannerUrl &&
                      "text-white/70"
                  )}
                >
                  {formatDistanceToNow(new Date(comment.createdAt), {
                    addSuffix: true,
                  })}
                </span>
                {comment.isPinned && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary uppercase tracking-wider">
                    <Pin className="size-3 fill-current" />
                    Pinned
                  </span>
                )}
              </div>
            </div>

            <p
              className={cn(
                "text-sm md:text-base leading-relaxed wrap-break-word",
                !isReply && comment.user.equippedBannerUrl
                  ? "text-white drop-shadow-sm font-medium"
                  : "text-muted-foreground/80"
              )}
            >
              {comment.content}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center border rounded-full bg-muted/30 hover:bg-muted/50 transition-colors overflow-hidden h-8">
              <button
                onClick={handleLike}
                className={cn(
                  "flex items-center gap-1 px-3 h-full transition-colors",
                  hasLiked
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground",
                  !isReply &&
                    comment.user.equippedBannerUrl &&
                    !hasLiked &&
                    "text-white/70 hover:text-white"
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
                    : "text-muted-foreground",
                  !isReply &&
                    comment.user.equippedBannerUrl &&
                    !hasDisliked &&
                    "text-white/70 hover:text-white"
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
                className={cn(
                  "h-8 px-2 text-muted-foreground hover:text-foreground",
                  !isReply &&
                    comment.user.equippedBannerUrl &&
                    "text-white/70 hover:text-white hover:bg-white/10"
                )}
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
                    className={cn(
                      "h-8 px-2 text-muted-foreground hover:text-destructive",
                      !isReply &&
                        comment.user.equippedBannerUrl &&
                        "text-white/70 hover:text-destructive hover:bg-destructive/10"
                    )}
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

            {canModerate && !isReply && (
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 px-2 text-muted-foreground hover:text-primary",
                  !isReply &&
                    comment.user.equippedBannerUrl &&
                    !comment.isPinned &&
                    "text-white/70 hover:text-white hover:bg-white/10",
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

          {showReplyForm && (
            <form
              onSubmit={handleReply}
              className="space-y-2 mt-4 bg-muted/20 p-3 rounded-lg border border-border/50 relative z-20"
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

      <div className="space-y-3 mt-4 relative z-10">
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
    </UserBanner>
  );
}
