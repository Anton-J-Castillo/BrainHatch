"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  IconMessage,
  IconUsers,
  IconClock,
  IconArrowRight,
} from "@tabler/icons-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface Thread {
  id: string;
  title: string;
  slug: string;
  createdAt: Date;
  author: {
    name: string | null;
  };
  _count: {
    posts: number;
  };
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  threads: Thread[];
  _count: {
    threads: number;
  };
}

interface ForumsOverviewProps {
  categories: Category[];
}

export function ForumsOverview({ categories }: ForumsOverviewProps) {
  return (
    <div className="space-y-4">
      {categories.map((category) => {
        const latestThread = category.threads[0];
        const totalPosts = category.threads.reduce(
          (sum: number, thread: Thread) => sum + (thread._count?.posts || 0),
          0
        );

        return (
          <Link
            key={category.id}
            href={`/forums/${category.slug}`}
            className="block"
          >
            <Card className="hover:shadow-md transition-all duration-200 hover:border-primary/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start gap-4">
                  {/* Category Icon */}
                  <div className="flex size-10 sm:size-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                    <IconMessage className="size-5 sm:size-6" />
                  </div>

                  {/* Category Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-1">
                      <div>
                        <h2 className="text-xl font-bold group-hover:text-primary transition-colors">
                          {category.name}
                        </h2>
                        {category.description && (
                          <p className="text-muted-foreground text-xs sm:text-sm line-clamp-1">
                            {category.description}
                          </p>
                        )}
                      </div>

                      <IconArrowRight className="size-4 text-muted-foreground shrink-0 mt-1" />
                    </div>

                    {/* Stats */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Badge
                        variant="outline"
                        className="flex items-center gap-1 text-[10px] sm:text-xs"
                      >
                        <IconMessage className="size-3" />
                        <span>{category._count.threads} threads</span>
                      </Badge>
                      <Badge
                        variant="outline"
                        className="flex items-center gap-1 text-[10px] sm:text-xs"
                      >
                        <IconUsers className="size-3" />
                        <span>{totalPosts} posts</span>
                      </Badge>
                    </div>

                    {/* Latest Activity */}
                    {latestThread && (
                      <div className="mt-3 pt-3 border-t border-muted/30">
                        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-muted-foreground overflow-hidden">
                          <IconClock className="size-3 shrink-0" />
                          <span className="shrink-0">Latest:</span>
                          <span className="font-medium text-foreground truncate max-w-[150px] sm:max-w-none">
                            {latestThread.title}
                          </span>
                          <span className="shrink-0">•</span>
                          <span className="shrink-0">
                            {formatDistanceToNow(
                              new Date(latestThread.createdAt),
                              {
                                addSuffix: true,
                              }
                            )}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}

      {categories.length === 0 && (
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardContent className="p-12 text-center text-muted-foreground">
            <IconMessage className="size-12 mx-auto mb-4 opacity-20" />
            <h3 className="text-lg font-semibold">No categories yet</h3>
            <p>Community forums will appear here.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
