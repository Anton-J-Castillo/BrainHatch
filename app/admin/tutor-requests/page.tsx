import { getPendingTutors } from "@/app/actions/tutoring";
import { EmptyState } from "@/components/general/EmptyState";
import { PendingTutorCard } from "./_components/PendingTutorCard";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default async function TutorRequestsPage() {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Pending Tutor Applications</h1>
          <p className="text-muted-foreground mt-2">
            Review and manage tutor applications
          </p>
        </div>
      </div>

      <Suspense fallback={<PendingTutorsSkeletonLayout />}>
        <RenderPendingTutors />
      </Suspense>
    </>
  );
}

async function RenderPendingTutors() {
  const tutors = await getPendingTutors();

  if (tutors.length === 0) {
    return (
      <EmptyState
        title="No pending applications"
        description="There are currently no tutor applications waiting for review"
        buttonText="Back to Dashboard"
        href="/admin"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {tutors.map((tutor) => (
        <PendingTutorCard key={tutor.id} tutor={tutor} />
      ))}
    </div>
  );
}

function PendingTutorsSkeletonLayout() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="border rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 flex-1" />
          </div>
        </div>
      ))}
    </div>
  );
}
