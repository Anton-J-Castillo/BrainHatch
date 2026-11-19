import { getCategoryThreads } from "@/app/data/forum/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IconMessage, IconEye, IconClock, IconPin, IconLock } from "@tabler/icons-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { notFound } from "next/navigation";
import { NewThreadButton } from "./_components/NewThreadButton";
import { DeleteThreadButton } from "./_components/DeleteThreadButton";
import { requireUser } from "@/app/data/user/require-user";
import { CommunityLeaderboard } from "@/app/(public)/_components/community/CommunityLeaderboard";

export const dynamic = 'force-dynamic';

type Params = Promise<{ category: string }>;

export default async function CategoryPage({ params }: { params: Params }) {
  const { category: categorySlug } = await params;
  const category = await getCategoryThreads(categorySlug);

  const session = await requireUser();

  if (!category) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <Link
              href="/forums"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Forums
            </Link>
            <span className="text-muted-foreground">/</span>
            <h1 className="text-4xl font-bold tracking-tight">{category.name}</h1>
          </div>
          {category.description && (
            <p className="text-lg text-muted-foreground">{category.description}</p>
          )}
        </div>

        <NewThreadButton categoryId={category.id} />
      </div>

      {/* Threads List */}
      <div className="space-y-3">
        {category.threads.map((thread) => {
          const latestPost = thread.posts[0];
          const replyCount = Math.max((thread._count?.posts || 0) - 1, 0);

          return (
            <div key={thread.id} className="relative">
              <Link  href={`/forums/${categorySlug}/${thread.slug}`}>
                  <Card className="hover:shadow-md transition-all duration-200 hover:border-primary/50">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Thread Icon */}
                        <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                          <IconMessage className="size-6" />
                        </div>

                        {/* Thread Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-3 mb-2">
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

                          <h3 className="text-xl font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                            {thread.title}
                          </h3>

                          {/* Thread Meta */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-foreground">
                                {thread.author.name || thread.author.email || 'Anonymous'}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              <IconClock className="size-4" />
                              <span>
                                {formatDistanceToNow(new Date(thread.createdAt), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              <IconMessage className="size-4" />
                              <span>{replyCount} {replyCount === 1 ? 'reply' : 'replies'}</span>
                            </div>

                            <div className="flex items-center gap-1">
                              <IconEye className="size-4" />
                              <span>{thread.views} views</span>
                            </div>
                          </div>

                          {/* Latest Reply Info */}
                          {latestPost && latestPost.createdAt !== thread.createdAt && (
                            <div className="mt-3 pt-3 border-t text-sm">
                              <span className="text-muted-foreground">Latest reply by </span>
                              <span className="font-medium">
                                {latestPost.author.name || latestPost.author.email || 'Anonymous'}
                              </span>
                              <span className="text-muted-foreground"> • </span>
                              <span className="text-muted-foreground">
                                {formatDistanceToNow(new Date(latestPost.createdAt), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
                {(session.id === thread.authorId || session.role === "admin") && (
                  <div className="absolute top-2 right-2">
                    <DeleteThreadButton threadId={thread.id} />
                  </div>
                )}
            </div>
            
          );
        })}

        {category.threads.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <IconMessage className="size-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No threads yet</h3>
              <p className="text-muted-foreground mb-6">
                Be the first to start a discussion in this category!
              </p>
              <NewThreadButton categoryId={category.id} />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Forum Leaderboard */}
      <div className="mt-10">
        <CommunityLeaderboard
          title="Forum Leaderboards"
          description="Top community contributors: messages, resources, and time spent"
          maxHeight="max-h-[340px]"
        />
      </div>
    </div>
  );
}