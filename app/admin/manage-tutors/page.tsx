import { getTutors } from "@/app/actions/tutoring";
import { TutorManagementCard } from "./_components/TutorManagementCard";

export const metadata = {
  title: "Manage Tutors | Admin | BrainHatch",
  description: "Manage approved tutors",
};

export default async function ManageTutorsPage() {
  const tutors = await getTutors();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Tutors</h1>
        <p className="text-muted-foreground mt-2">
          View and manage all approved tutors
        </p>
      </div>

      {tutors.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No approved tutors yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {tutors.map((tutor) => (
            <TutorManagementCard key={tutor.id} tutor={tutor} />
          ))}
        </div>
      )}
    </div>
  );
}
