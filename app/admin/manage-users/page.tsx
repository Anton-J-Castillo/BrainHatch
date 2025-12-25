import { getTutors } from "@/app/actions/tutoring";
import { getCreators } from "@/app/actions/manage-users";
import { TutorManagementCard } from "@/app/admin/manage-tutors/_components/TutorManagementCard";
import { CreatorManagementCard } from "./_components/CreatorManagementCard";
import { ManageUsersTabs } from "./_components/ManageUsersTabs";

export const metadata = {
  title: "Manage Users | Admin | BrainHatch",
  description: "Manage approved tutors and creators",
};

export default async function ManageUsersPage() {
  const [tutors, creators] = await Promise.all([getTutors(), getCreators()]);

  const tutorContent =
    tutors.length === 0 ? (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No approved tutors yet</p>
      </div>
    ) : (
      <div className="grid gap-4">
        {tutors.map((tutor) => (
          <TutorManagementCard key={tutor.id} tutor={tutor} />
        ))}
      </div>
    );

  const creatorContent =
    creators.length === 0 ? (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No approved creators yet</p>
      </div>
    ) : (
      <div className="grid gap-4">
        {creators.map((creator) => (
          <CreatorManagementCard key={creator.id} creator={creator} />
        ))}
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Users</h1>
        <p className="text-muted-foreground mt-2">
          View and manage all approved tutors and creators
        </p>
      </div>

      <ManageUsersTabs
        tutorCount={tutors.length}
        creatorCount={creators.length}
        tutorContent={tutorContent}
        creatorContent={creatorContent}
      />
    </div>
  );
}
