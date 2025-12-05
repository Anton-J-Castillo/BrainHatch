import { TutorApplicationForm } from "../_components/TutorApplicationForm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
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

  return (
    <div className="container max-w-2xl py-10">
      <Card>
        <CardHeader>
          <CardTitle>Become a Tutor</CardTitle>
          <CardDescription>
            Fill out the form below to apply. Once approved, your profile will
            be visible to students.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TutorApplicationForm userId={session.user.id} />
        </CardContent>
      </Card>
    </div>
  );
}
