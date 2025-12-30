/* eslint-disable @typescript-eslint/no-explicit-any */
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getSocialData, getPublicStudyGroups } from "./actions";
import { SocialClient } from "./SocialClient";

export default async function SocialPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const socialData = await getSocialData();
  const publicGroups = await getPublicStudyGroups();

  return (
    <SocialClient
      socialData={socialData as any}
      publicGroups={publicGroups as any}
      currentUserId={session?.user?.id || ""}
    />
  );
}
