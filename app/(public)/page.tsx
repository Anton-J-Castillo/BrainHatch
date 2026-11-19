import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import {
  getCommunityFeedPosts,
  getCommunityEvents,
  getCommunityResources,
  getCommunityNewsletter,
} from "@/app/actions/community";
import { CommunityHeroBanner } from "./_components/community/CommunityHeroBanner";
import { CommunityFeed, FeedPost } from "./_components/community/CommunityFeed";
import { CommunityNewsletterCard } from "./_components/community/CommunityNewsletterCard";
import { CommunityEventsCard } from "./_components/community/CommunityEventsCard";
import { CommunityResourcesCard } from "./_components/community/CommunityResourcesCard";
import { CommunityLeaderboard } from "./_components/community/CommunityLeaderboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (err) {
    console.error("Home: Error getting session ->", err);
  }

  const isLoggedIn = !!session?.user;
  const isAdmin = session?.user?.role === "admin";

  const [posts, events, resources, newsletter] =
    await Promise.all([
      getCommunityFeedPosts({ limit: 30 }),
      getCommunityEvents(),
      getCommunityResources(),
      getCommunityNewsletter(),
    ]);

  return (
    <div className="py-6 sm:py-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Welcoming Community Banner */}
      <CommunityHeroBanner
        isLoggedIn={isLoggedIn}
        userName={session?.user?.name || session?.user?.email?.split("@")[0]}
      />

      {/* Main 2-Column Community Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left Column: Community Forum Feed (top) + Leaderboard (bottom) */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between pb-1 border-b border-border/40">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Community Feed
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Wins, accomplishments, discussions, and study questions
              </p>
            </div>
          </div>

          {/* Forum feed box grows to fill the vertical space */}
          <div className="flex-1 flex flex-col min-h-[380px]">
            <CommunityFeed
              initialPosts={posts as unknown as FeedPost[]}
              isLoggedIn={isLoggedIn}
            />
          </div>

          {/* Community Leaderboard in the same left area, shifted down to align with Study Resources bottom edge */}
          <div className="pt-2">
            <CommunityLeaderboard
              initialType="forums"
              title="Community Leaderboard"
              description="Top active students & contributors across BrainHatch"
              maxHeight="max-h-[340px]"
            />
          </div>
        </div>

        {/* Right Column: Newsletter → Events → Resources (bottom-most right card) */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
          {/* Newsletter / Bulletin */}
          <CommunityNewsletterCard
            newsletter={newsletter}
            isAdmin={isAdmin}
          />

          {/* Upcoming Study Events & Jams */}
          <CommunityEventsCard
            events={events}
            isAdmin={isAdmin}
          />

          {/* Curated Study Resources & Cheatsheets */}
          <CommunityResourcesCard
            resources={resources}
            isAdmin={isAdmin}
          />
        </div>
      </div>
    </div>
  );
}
