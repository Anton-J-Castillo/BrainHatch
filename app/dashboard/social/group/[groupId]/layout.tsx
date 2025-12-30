import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getGroupData } from "../../actions";
import GroupLayoutContent from "./_components/GroupLayoutContent";

interface GroupData {
  id: string;
  name: string;
  creatorId: string;
  members: unknown[];
}

export default async function StudyGroupLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  const group = await getGroupData(groupId);

  if (!group) redirect("/dashboard/social?tab=groups");

  return (
    <GroupLayoutContent
      params={{ groupId }}
      group={group as unknown as GroupData}
      currentUserId={session.user.id}
    >
      {children}
    </GroupLayoutContent>
  );
}
