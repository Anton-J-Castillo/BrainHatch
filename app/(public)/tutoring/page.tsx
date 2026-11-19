import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getTutors, getUserTutorProfile } from "@/app/actions/tutoring";
import { TutorCard } from "./_components/TutorCard";
import { TutorFilter } from "./_components/TutorFilter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  IconFileAi,
  IconSchool,
  IconPlus,
  IconCheck,
  IconSparkles,
  IconClock,
  IconStar,
} from "@tabler/icons-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface TutoringPageProps {
  searchParams: Promise<{ subject?: string; query?: string }>;
}

export default async function TutoringPage({ searchParams }: TutoringPageProps) {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (e) {
    console.error("TutoringPage: Error getting session ->", e);
  }

  const params = await searchParams;
  const tutors = await getTutors({
    subject: params.subject,
    query: params.query,
  });

  const userTutorProfile = session?.user?.id
    ? await getUserTutorProfile(session.user.id)
    : null;

  return (
    <div className="py-6 sm:py-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="size-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <IconFileAi className="size-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Tutoring Hub
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Connect with verified peer tutors across Math, Science, Coding, and Languages. Book 1-on-1 sessions tailored to your pace.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {userTutorProfile ? (
            <Link href="/dashboard/tutoring">
              <Button variant="outline" className="gap-2 font-semibold shadow-xs">
                <IconSchool className="size-4 text-primary" />
                <span>My Tutor Dashboard</span>
              </Button>
            </Link>
          ) : (
            <Link href="/tutoring/apply">
              <Button className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-md">
                <IconPlus className="size-4" />
                <span>Become a Tutor</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Filter Component */}
      <TutorFilter basePath="/tutoring" />

      {/* Tutors Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold tracking-tight">
            Available Tutors
            <span className="text-xs font-normal text-muted-foreground ml-2">
              ({tutors.length} {tutors.length === 1 ? "tutor" : "tutors"} found)
            </span>
          </h2>
        </div>

        {tutors.length === 0 ? (
          <Card className="border border-dashed p-12 text-center text-muted-foreground bg-card/30">
            <div className="size-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto mb-3">
              <IconFileAi className="size-6" />
            </div>
            <h3 className="font-semibold text-foreground text-lg mb-1">
              No tutors found matching your criteria
            </h3>
            <p className="text-sm max-w-sm mx-auto mb-4">
              Try searching for a different subject or clear your filters to see all available tutors.
            </p>
            <Link href="/tutoring/apply">
              <Button size="sm">Apply to Tutor this Subject</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tutors.map((tutor) => (
              <TutorCard key={tutor.id} tutor={tutor} />
            ))}
          </div>
        )}
      </div>

      {/* Tutoring How It Works Feature Cards */}
      <div className="pt-8 border-t border-border/40">
        <h3 className="text-lg font-bold mb-4 text-center sm:text-left">
          How BrainHatch Tutoring Works
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-border/60 bg-card/50 space-y-2">
            <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-sm">
              1
            </div>
            <h4 className="font-semibold text-sm">Find Your Match</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Browse profiles, see tutor specializations, rates, and verified student reviews.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/60 bg-card/50 space-y-2">
            <div className="size-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-sm">
              2
            </div>
            <h4 className="font-semibold text-sm">Request a Session</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Pick an available time slot and describe what you want help with before your session.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/60 bg-card/50 space-y-2">
            <div className="size-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold text-sm">
              3
            </div>
            <h4 className="font-semibold text-sm">Learn & Celebrate</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Meet virtually in BrainHatch study rooms and post your accomplishments on the community feed!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
