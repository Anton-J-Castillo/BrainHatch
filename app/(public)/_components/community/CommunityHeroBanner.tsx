"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CommunityPostDialog } from "./CommunityPostDialog";
import {
  IconTrophy,
  IconSchool,
  IconFileAi,
  IconSparkles,
  IconArrowRight,
  IconFlame,
} from "@tabler/icons-react";
import Link from "next/link";

interface CommunityHeroBannerProps {
  isLoggedIn: boolean;
  userName?: string | null;
}

export function CommunityHeroBanner({
  isLoggedIn,
  userName,
}: CommunityHeroBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-background to-amber-500/10 p-6 sm:p-8 shadow-sm mb-8">
      {/* Decorative gradient glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 size-48 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className="bg-background/80 backdrop-blur-xs text-primary border-primary/30 text-xs gap-1.5 py-1 px-3 shadow-xs"
            >
              <IconSparkles className="size-3.5 text-primary" />
              Community & Learning Hub
            </Badge>
            {isLoggedIn && (
              <Badge variant="secondary" className="text-xs">
                Welcome back, {userName || "Learner"}!
              </Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            Connect, Share Accomplishments & Learn Together
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            BrainHatch is your community study space. Celebrate your milestones, grab free study guides, join active study groups, or connect with verified tutors.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
          <CommunityPostDialog
            defaultCategory="success-stories"
            isLoggedIn={isLoggedIn}
          >
            <Button
              size="lg"
              className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md font-semibold cursor-pointer"
            >
              <IconTrophy className="size-4.5" />
              <span>Share Win</span>
            </Button>
          </CommunityPostDialog>

          <Link href="/study-groups">
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto gap-2 bg-background/60 backdrop-blur-xs hover:bg-background border-border/80 shadow-xs cursor-pointer"
            >
              <IconSchool className="size-4.5 text-primary" />
              <span>Study Groups</span>
            </Button>
          </Link>

          <Link href="/tutoring">
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto gap-2 bg-background/60 backdrop-blur-xs hover:bg-background border-border/80 shadow-xs cursor-pointer"
            >
              <IconFileAi className="size-4.5 text-blue-500" />
              <span>Tutoring</span>
            </Button>
          </Link>
        </div>
      </div>

      {!isLoggedIn && (
        <div className="mt-6 pt-4 border-t border-border/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground bg-background/40 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-4 sm:px-8">
          <span className="flex items-center gap-2">
            <IconFlame className="size-4 text-amber-500" />
            <span>
              <strong>Visiting for the first time?</strong> Create a free account in 10 seconds to chat, create groups, and post your wins.
            </span>
          </span>
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline flex items-center gap-1 shrink-0"
          >
            Get Started &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
