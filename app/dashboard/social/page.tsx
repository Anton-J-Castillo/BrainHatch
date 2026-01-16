import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getSocialData, getPublicStudyGroups } from "./actions";
import { SocialClient } from "./SocialClient";
import { getForumCategories } from "@/app/data/forum/actions";

export default async function SocialPage() {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("SocialPage: Error getting session ->", error);
  }
  const socialData = await getSocialData();
  const publicGroups = await getPublicStudyGroups();
  const forumCategories = await getForumCategories();

  return (
    <SocialClient
      socialData={socialData}
      publicGroups={publicGroups}
      forumCategories={forumCategories}
      currentUserId={session?.user?.id || ""}
    />
  );
}
