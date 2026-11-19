import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  getGroupData,
  getGroupMessages,
  markAsRead,
} from "@/app/dashboard/social/actions";
import { StudyGroupRoomClient } from "./_components/StudyGroupRoomClient";

export const dynamic = "force-dynamic";

interface StudyGroupPageProps {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function StudyGroupRoomPage({
  params,
  searchParams,
}: StudyGroupPageProps) {
  const { groupId } = await params;
  const { tab } = await searchParams;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const [group, messages] = await Promise.all([
    getGroupData(groupId),
    getGroupMessages(groupId),
  ]);

  if (!group) {
    redirect("/study-groups");
  }

  if (group.conversation?.id) {
    await markAsRead(group.conversation.id);
  }

  const currentUser = {
    id: session.user.id,
    name: session.user.name,
    image: session.user.image ?? null,
  };

  return (
    <StudyGroupRoomClient
      group={group}
      messages={messages}
      currentUser={currentUser}
      initialTab={tab || "chat"}
    />
  );
}
