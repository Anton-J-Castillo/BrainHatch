import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getSocialData } from "./actions";
import { SocialClient } from "./SocialClient";

export default async function SocialPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const socialData = await getSocialData();

  return (
    <SocialClient
      socialData={socialData}
      currentUserId={session?.user?.id || ""}
    />
  );
}
