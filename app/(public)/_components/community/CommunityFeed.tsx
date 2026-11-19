"use client";

import { useState, useTransition } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UsernameDisplay } from "@/components/cosmetics/UsernameDisplay";
import {
  IconHeart,
  IconHeartFilled,
  IconMessageCircle,
  IconTrophy,
  IconHelp,
  IconMessage,
  IconPin,
  IconSparkles,
  IconFlame,
  IconShare,
} from "@tabler/icons-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { togglePostLike } from "@/app/actions/community";
import { CommunityPostDialog } from "./CommunityPostDialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface FeedPost {
  id: string;
  title: string;
  slug: string;
  isPinned: boolean;
  isLocked: boolean;
  views: number;
  createdAt: Date | string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  author: {
    id: string;
    name: string | null;
    image: string | null;
    role: string | null;
    level: number;
    usernameEffect?: string | null;
  };
  replyCount: number;
  firstPost: {
    id: string;
    content: string;
    likeCount: number;
    hasLiked: boolean;
  } | null;
}

interface CommunityFeedProps {
  initialPosts: FeedPost[];
  isLoggedIn: boolean;
}

export function CommunityFeed({ initialPosts, isLoggedIn }: CommunityFeedProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [posts, setPosts] = useState<FeedPost[]>(initialPosts);
  const [, startTransition] = useTransition();

  const filterTabs = [
    { label: "All Feed", value: "all", icon: IconFlame },
    { label: "Accomplishments", value: "success-stories", icon: IconTrophy },
    { label: "Study Questions", value: "course-questions", icon: IconHelp },
    { label: "Discussions", value: "general-discussion", icon: IconMessage },
  ];

  const filteredPosts = posts.filter((p) => {
    if (selectedFilter === "all") return true;
    return p.category.slug === selectedFilter;
  });

  const handleLike = (postIndex: number) => {
    if (!isLoggedIn) {
      toast.info("Please sign in to like community posts!");
      return;
    }

    const post = filteredPosts[postIndex];
    if (!post?.firstPost) return;

    const originalLiked = post.firstPost.hasLiked;
    const originalCount = post.firstPost.likeCount;

    // Optimistic update
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === post.id && p.firstPost) {
          return {
            ...p,
            firstPost: {
              ...p.firstPost,
              hasLiked: !originalLiked,
              likeCount: originalLiked ? originalCount - 1 : originalCount + 1,
            },
          };
        }
        return p;
      })
    );

    startTransition(async () => {
      const res = await togglePostLike(post.firstPost!.id);
      if (!res.success) {
        // Rollback on failure
        setPosts((prev) =>
          prev.map((p) => {
            if (p.id === post.id && p.firstPost) {
              return {
                ...p,
                firstPost: {
                  ...p.firstPost,
                  hasLiked: originalLiked,
                  likeCount: originalCount,
                },
              };
            }
            return p;
          })
        );
        toast.error("Failed to update like");
      }
    });
  };

  const getCategoryBadge = (slug: string, name: string) => {
    switch (slug) {
      case "success-stories":
        return (
          <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20 flex items-center gap-1">
            <IconTrophy className="size-3" />
            Accomplishment
          </Badge>
        );
      case "course-questions":
        return (
          <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 hover:bg-blue-500/20 flex items-center gap-1">
            <IconHelp className="size-3" />
            Study Question
          </Badge>
        );
      case "announcements":
        return (
          <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 hover:bg-purple-500/20 flex items-center gap-1">
            <IconSparkles className="size-3" />
            Announcement
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <IconMessage className="size-3" />
            {name}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-5 flex-1 flex flex-col">
      {/* Quick Post Prompt Bar */}
      <Card className="border border-border/80 shadow-xs bg-card/60 backdrop-blur-sm overflow-hidden shrink-0">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <Avatar className="size-10 border border-primary/20 shrink-0">
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                BH
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CommunityPostDialog isLoggedIn={isLoggedIn}>
                <button
                  type="button"
                  className="w-full text-left px-4 py-2.5 rounded-full bg-muted/60 hover:bg-muted text-sm text-muted-foreground transition-colors border border-border/50 cursor-pointer"
                >
                  Share an accomplishment, ask a question, or post a study tip...
                </button>
              </CommunityPostDialog>
            </div>
            <CommunityPostDialog
              defaultCategory="success-stories"
              isLoggedIn={isLoggedIn}
            >
              <Button
                size="sm"
                className="hidden sm:flex gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-xs"
              >
                <IconTrophy className="size-4" />
                Post Win
              </Button>
            </CommunityPostDialog>
          </div>
        </CardContent>
      </Card>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide shrink-0">
        {filterTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedFilter === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => setSelectedFilter(tab.value)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50"
              )}
            >
              <Icon className="size-3.5 sm:size-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Feed Posts — fills height to align with side columns */}
      <div className="space-y-4 flex-1 flex flex-col min-h-[320px]">
        {filteredPosts.length === 0 ? (
          <Card className="border border-dashed p-8 text-center text-muted-foreground bg-card/30 flex-1 flex flex-col items-center justify-center min-h-[280px]">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
              <IconSparkles className="size-6" />
            </div>
            <h3 className="font-semibold text-foreground text-lg mb-1">
              Be the first to post here!
            </h3>
            <p className="text-sm max-w-sm mx-auto mb-4">
              Share your latest milestone, exam prep victory, or kick off a discussion.
            </p>
            <CommunityPostDialog isLoggedIn={isLoggedIn}>
              <Button size="sm">Share Something</Button>
            </CommunityPostDialog>
          </Card>
        ) : (
          filteredPosts.map((post, idx) => {
            const isAccomplishment = post.category.slug === "success-stories";
            return (
              <Card
                key={post.id}
                className={cn(
                  "border transition-all duration-200 hover:shadow-md hover:border-primary/40 bg-card/70 backdrop-blur-xs overflow-hidden",
                  post.isPinned && "border-primary/50 bg-primary/5",
                  isAccomplishment && "border-amber-500/20 hover:border-amber-500/40"
                )}
              >
                <CardContent className="p-4 sm:p-6 space-y-3">
                  {/* Header: Author & Metadata */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="size-10 border border-primary/20 shrink-0">
                        <AvatarImage src={post.author.image || ""} />
                        <AvatarFallback className="font-semibold text-xs">
                          {post.author.name?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <UsernameDisplay
                            name={post.author.name || "BrainHatch Member"}
                            level={post.author.level}
                            effect={post.author.usernameEffect}
                            className="font-semibold text-sm"
                          />
                          {post.author.role === "admin" && (
                            <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 bg-primary/10 text-primary">
                              Staff
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(post.createdAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {post.isPinned && (
                        <Badge variant="default" className="gap-1 text-xs py-0.5">
                          <IconPin className="size-3" />
                          Pinned
                        </Badge>
                      )}
                      {getCategoryBadge(post.category.slug, post.category.name)}
                    </div>
                  </div>

                  {/* Post Title & Content */}
                  <Link
                    href={`/forums/${post.category.slug}/${post.slug}`}
                    className="block group"
                  >
                    <h3 className="text-base sm:text-lg font-bold group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    {post.firstPost?.content && (
                      <p className="text-sm text-muted-foreground mt-1.5 line-clamp-3 leading-relaxed">
                        {post.firstPost.content}
                      </p>
                    )}
                  </Link>

                  {/* Actions & Reactions Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLike(idx)}
                        className={cn(
                          "h-8 px-2.5 gap-1.5 rounded-full hover:bg-rose-500/10 hover:text-rose-500 transition-colors",
                          post.firstPost?.hasLiked && "text-rose-500 font-semibold"
                        )}
                      >
                        {post.firstPost?.hasLiked ? (
                          <IconHeartFilled className="size-4 text-rose-500" />
                        ) : (
                          <IconHeart className="size-4" />
                        )}
                        <span>{post.firstPost?.likeCount || 0}</span>
                      </Button>

                      <Link href={`/forums/${post.category.slug}/${post.slug}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 gap-1.5 rounded-full hover:bg-primary/10 hover:text-primary transition-colors"
                        >
                          <IconMessageCircle className="size-4" />
                          <span>{post.replyCount} {post.replyCount === 1 ? "reply" : "replies"}</span>
                        </Button>
                      </Link>
                    </div>

                    <Link
                      href={`/forums/${post.category.slug}/${post.slug}`}
                      className="text-xs font-medium hover:text-primary transition-colors flex items-center gap-1"
                    >
                      Join Discussion &rarr;
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
