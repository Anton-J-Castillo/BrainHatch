import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import {
  getUserTutorProfile,
  getTutorRequests,
  getTutors,
} from "@/app/actions/tutoring";
import { TutoringClient } from "./_components/TutoringClient";

export default async function TutoringDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; query?: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <h1 className="text-2xl font-bold mb-4 text-center">
          You must be logged in to view this page
        </h1>
      </div>
    );
  }

  const params = await searchParams;
  const tutorProfile = await getUserTutorProfile(session.user.id);
  const tutors = await getTutors({
    subject: params.subject,
    query: params.query,
  });

  const requests = tutorProfile ? await getTutorRequests(tutorProfile.id) : [];

  return (
    <TutoringClient
      tutors={tutors}
      userTutorProfile={tutorProfile}
      requests={requests}
      currentUserId={session.user.id}
    />
  );
}
