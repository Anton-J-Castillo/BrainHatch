import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import {
  getExploreStudyGroups,
  getMyStudyGroups,
} from "@/app/actions/study-groups";
import {
  StudyGroupsClient,
  StudyGroupItem,
} from "./_components/StudyGroupsClient";

export const dynamic = "force-dynamic";

export default async function StudyGroupsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (e) {
    console.error("StudyGroupsPage: Error getting session ->", e);
  }

  const params = await searchParams;
  const [exploreGroups, myGroups] = await Promise.all([
    getExploreStudyGroups(params.q),
    getMyStudyGroups(),
  ]);

  return (
    <StudyGroupsClient
      exploreGroups={exploreGroups as unknown as StudyGroupItem[]}
      myGroups={myGroups as unknown as StudyGroupItem[]}
      isLoggedIn={!!session?.user}
    />
  );
}
