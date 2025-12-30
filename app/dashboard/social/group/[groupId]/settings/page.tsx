import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import GroupSettingsClient from "./_components/GroupSettingsClient";

export default async function GroupSettingsPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  const group = await prisma.studyGroup.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: {
          user: true,
          role: true,
        },
      },
      roles: true,
    },
  });

  if (!group || group.creatorId !== session.user.id) {
    redirect(`/dashboard/social/group/${groupId}`);
  }

  return (
    <div className="p-6 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Group Management</h1>
        <p className="text-muted-foreground">
          Update your study group settings and manage members.
        </p>
      </div>

      <GroupSettingsClient group={group as any} roles={group.roles} />
    </div>
  );
}
