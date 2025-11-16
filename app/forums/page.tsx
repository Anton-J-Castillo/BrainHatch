import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IconMessage, IconUsers, IconClock, IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { getForumCategories } from "../data/forum/actions";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

export default async function ForumsPage() {
  const categories = await getForumCategories();

  return (
    <div className="container mx-auto py-8 max-w-6xl">
           <Link href="/" className={buttonVariants({
        variant: 'outline',
        className: 'absolute top-4 left-4'
    })}>
        <ArrowLeft className="size-4" />
        Back
    </Link>
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-3">Community Forums</h1>
        <p className="text-lg text-muted-foreground">
          Connect with other learners, ask questions, and share your knowledge
        </p>
      </div>

      <div className="space-y-4">
        {categories.map((category) => {
          const latestThread = category.threads[0];
          const totalPosts = category.threads.reduce(
            (sum, thread) => sum + (thread._count?.posts || 0),
            0
          );

          return (
            <Link key={category.id} href={`/forums/${category.slug}`} className="block">
              <Card className="hover:shadow-lg transition-all duration-200 hover:border-primary/50">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Category Icon */}
                    <div className="flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                      <IconMessage className="size-7" />
                    </div>

                    {/* Category Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <h2 className="text-2xl font-semibold mb-1 group-hover:text-primary transition-colors">
                            {category.name}
                          </h2>
                          {category.description && (
                            <p className="text-muted-foreground text-sm line-clamp-2">
                              {category.description}
                            </p>
                          )}
                        </div>
                        
                        <IconArrowRight className="size-5 text-muted-foreground shrink-0 mt-1" />
                      </div>

                      {/* Stats */}
                      <div className="flex flex-wrap gap-4 mt-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="flex items-center gap-1">
                            <IconMessage className="size-3" />
                            <span>{category._count.threads} threads</span>
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="flex items-center gap-1">
                            <IconUsers className="size-3" />
                            <span>{totalPosts} posts</span>
                          </Badge>
                        </div>
                      </div>

                      {/* Latest Activity */}
                      {latestThread && (
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <IconClock className="size-4" />
                            <span>Latest:</span>
                            <span className="font-medium text-foreground line-clamp-1">
                              {latestThread.title}
                            </span>
                            <span>•</span>
                            <span>
                              {formatDistanceToNow(new Date(latestThread.createdAt), {
                                addSuffix: true,
                              })}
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
          <Card>
            <CardContent className="p-12 text-center">
              <IconMessage className="size-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No categories yet</h3>
              <p className="text-muted-foreground">
                Forum categories will appear here once they are created.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}