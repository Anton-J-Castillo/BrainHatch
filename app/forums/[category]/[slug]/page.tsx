import { getThread } from "@/app/data/forum/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IconPin, IconLock, IconEye, IconClock, IconMessage } from "@tabler/icons-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { notFound } from "next/navigation";
//import { Separator } from "@/components/ui/separator";
import { PostCard } from "./_components/PostCard";
import { ReplyForm } from "./_components/ReplyForm";
import { CommunityLeaderboard } from "@/app/(public)/_components/community/CommunityLeaderboard";

export const dynamic = 'force-dynamic';

type Params = Promise<{ category: string; slug: string }>;

export default async function ThreadPage({ params }: { params: Params }) {
  const { category: categorySlug, slug: threadSlug } = await params;
  const thread = await getThread(threadSlug);

  if (!thread) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-muted-foreground">
        <Link href="/forums" className="hover:text-foreground transition-colors">
          Forums
        </Link>
        <span>/</span>
        <Link
          href={`/forums/${categorySlug}`}
          className="hover:text-foreground transition-colors"
        >
          {thread.category.name}
        </Link>
        <span>/</span>
        <span className="text-foreground">{thread.title}</span>
      </div>

      {/* Thread Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-3 mb-4">
            {thread.isPinned && (
              <Badge variant="default" className="flex items-center gap-1">
                <IconPin className="size-3" />
                Pinned
              </Badge>
            )}
            {thread.isLocked && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <IconLock className="size-3" />
                Locked
              </Badge>
            )}
          </div>

          <h1 className="text-3xl font-bold tracking-tight mb-4">{thread.title}</h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                {thread.author.name?.[0] || thread.author.email?.[0] || 'A'}
              </div>
              <span className="font-medium text-foreground">
                {thread.author.name || thread.author.email || 'Anonymous'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <IconClock className="size-4" />
              <span>
                {formatDistanceToNow(new Date(thread.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <IconMessage className="size-4" />
              <span>{thread.posts.length} {thread.posts.length === 1 ? 'post' : 'posts'}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <IconEye className="size-4" />
              <span>{thread.views} views</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Posts */}
      <div className="space-y-4">
        {thread.posts.map((post, index) => (
          <PostCard
            key={post.id}
            post={post}
            isFirstPost={index === 0}
            threadId={thread.id}
            isLocked={thread.isLocked}
          />
        ))}
      </div>

      {/* Reply Form */}
      {!thread.isLocked && (
        <div className="mt-8">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Reply to this thread</h3>
              <ReplyForm threadId={thread.id} />
            </CardContent>
          </Card>
        </div>
      )}

      {thread.isLocked && (
        <Card className="mt-8">
          <CardContent className="p-6 text-center">
            <IconLock className="size-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">
              This thread has been locked and no new replies can be added.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Community Leaderboard */}
      <div className="mt-10">
        <CommunityLeaderboard
          title="Community Leaderboards"
          description="Most messages, resources uploaded, and study time"
          maxHeight="max-h-[320px]"
        />
      </div>
    </div>
  );
}