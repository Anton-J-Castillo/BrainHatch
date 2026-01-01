import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getSocialData, getPublicStudyGroups } from "./actions";
import { SocialClient } from "./SocialClient";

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

  return (
    <SocialClient
      socialData={socialData}
      publicGroups={publicGroups}
      currentUserId={session?.user?.id || ""}
    />
  );
}
