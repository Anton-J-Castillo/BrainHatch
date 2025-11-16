"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IconHeart, IconMessageCircle, IconTrash, IconClock } from "@tabler/icons-react";
import { formatDistanceToNow } from "date-fns";
import { togglePostLike, deletePost } from "@/app/data/forum/actions";
import { toast } from "sonner";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { authClient } from "@/lib/auth-client"; // ✅ named import
import { ReplyForm } from "./ReplyForm";

type Post = {
  id: string;
  content: string;
  isEdited: boolean;
  createdAt: Date;
  author: {
    id: string;
    name: string | null;
    email?: string;
  };
  replies?: Post[];
  _count?: {
    likes: number;
  };
  likes?: { userId: string }[];
};

type PostCardProps = {
  post: Post;
  isFirstPost?: boolean;
  threadId: string;
  isLocked: boolean;
  isReply?: boolean;
};

export function PostCard({ post, isFirstPost, threadId, isLocked, isReply }: PostCardProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const session = authClient.useSession();
  const user = session.data?.user;

  const isLiked = post.likes?.some(like => like.userId === user?.id) || false;
  const likeCount = post._count?.likes || 0;
  const isAuthor = user?.id === post.author.id;
  const isAdmin = user?.role === 'admin';

  async function handleLike() {
    if (!user) {
      toast.error("You must be logged in to like posts");
      return;
    }
    
    setIsLiking(true);
    try {
      await togglePostLike(post.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to like post");
    } finally {
      setIsLiking(false);
    }
  }

  async function handleDelete() {
    try {
      await deletePost(post.id);
      toast.success("Post deleted successfully");
      setShowDeleteDialog(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete post");
    }
  }

  return (
    <>
      <Card className={isReply ? "ml-12 bg-muted/30" : ""}>
        <CardContent className="p-6">
          {/* Post Header */}
          <div className="flex items-start gap-4 mb-4">
            <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold shrink-0">
              {post.author.name?.[0] || post.author.email?.[0] || 'A'}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold">
                  {post.author.name || post.author.email || 'Anonymous'}
                </span>
                {isFirstPost && (
                  <Badge variant="secondary" className="text-xs">
                    Original Post
                  </Badge>
                )}
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <IconClock className="size-3" />
                  {formatDistanceToNow(new Date(post.createdAt), {
                    addSuffix: true,
                  })}
                  {post.isEdited && <span className="ml-1">(edited)</span>}
                </span>
              </div>
            </div>
          </div>

          {/* Post Content */}
          <div className="prose prose-sm dark:prose-invert max-w-none mb-4 whitespace-pre-wrap">
            {post.content}
          </div>

          {/* Post Actions */}
          <div className="flex items-center gap-3 pt-3 border-t">
            <Button
              variant="ghost"
              size="sm"
              className="gap-2"
              onClick={handleLike}
              disabled={isLiking || !user}
            >
              <IconHeart
                className={`size-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`}
              />
              <span>{likeCount}</span>
            </Button>

            {!isLocked && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-2"
                onClick={() => setShowReplyForm(!showReplyForm)}
              >
                <IconMessageCircle className="size-4" />
                Reply
              </Button>
            )}

            {(isAuthor || isAdmin) && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 ml-auto"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <IconTrash className="size-4" />
                  Delete
                </Button>
              </>
            )}
          </div>

          {/* Reply Form */}
          {showReplyForm && (
            <div className="mt-4 pt-4 border-t">
              <ReplyForm
                threadId={threadId}
                parentId={post.id}
                onSuccess={() => setShowReplyForm(false)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Nested Replies */}
      {post.replies && post.replies.length > 0 && (
        <div className="space-y-4">
          {post.replies.map((reply) => (
            <PostCard
              key={reply.id}
              post={reply}
              threadId={threadId}
              isLocked={isLocked}
              isReply
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this post? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}