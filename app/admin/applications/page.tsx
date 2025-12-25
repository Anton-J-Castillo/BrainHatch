import { getPendingCreatorApplications } from "@/app/actions/creator-application";
import { getPendingTutors } from "@/app/actions/tutoring";
import { EmptyState } from "@/components/general/EmptyState";
import { CreatorApplicationCard } from "./_components/CreatorApplicationCard";
import { PendingTutorCard } from "./_components/PendingTutorCard";
import { ApplicationsTabs } from "./_components/ApplicationsTabs";

export default async function ApplicationsPage() {
  const creatorApplications = await getPendingCreatorApplications();
  const tutorApplications = await getPendingTutors();

  const renderCreatorContent = () => {
    if (creatorApplications.length === 0) {
      return (
        <EmptyState
          title="No creator applications"
          description="There are currently no creator applications waiting for review"
          buttonText="Back to Dashboard"
          href="/admin"
        />
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {creatorApplications.map((app) => (
          <CreatorApplicationCard key={app.id} application={app} />
        ))}
      </div>
    );
  };

  const renderTutorContent = () => {
    if (tutorApplications.length === 0) {
      return (
        <EmptyState
          title="No tutor applications"
          description="There are currently no tutor applications waiting for review"
          buttonText="Back to Dashboard"
          href="/admin"
        />
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {tutorApplications.map((tutor) => (
          // We need to move PendingTutorCard or import it to make this clean.
          // For now, let's assume I move it.
          <PendingTutorCard key={tutor.id} tutor={tutor} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Application Requests</h1>
        <p className="text-muted-foreground mt-2">
          Review and manage applications for Creators and Tutors.
        </p>
      </div>

      <ApplicationsTabs
        creatorCount={creatorApplications.length}
        tutorCount={tutorApplications.length}
        creatorContent={renderCreatorContent()}
        tutorContent={renderTutorContent()}
      />
    </div>
  );
}
