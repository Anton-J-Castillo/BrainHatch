import { TutorApplicationForm } from "../_components/TutorApplicationForm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUserTutorProfile } from "@/app/actions/tutoring";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Apply to be a Tutor | BrainHatch",
  description: "Share your knowledge and earn money by tutoring on BrainHatch.",
};

export default async function TutorApplicationPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login?callbackUrl=/tutoring/apply");
  }

  // Fetch existing tutor profile if it exists
  const existingProfile = await getUserTutorProfile(session.user.id);
  const isEditing = existingProfile?.status === "APPROVED";

  return (
    <div className="container max-w-2xl mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>
            {isEditing ? "Edit Your Tutor Profile" : "Become a Tutor"}
          </CardTitle>
          <CardDescription>
            {isEditing
              ? "Update your tutor profile information below."
              : "Fill out the form below to apply. Once approved, your profile will be visible to students."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TutorApplicationForm
            userId={session.user.id}
            existingProfile={
              existingProfile
                ? {
                    ...existingProfile,
                    availability: existingProfile.availability as any,
                  }
                : null
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
