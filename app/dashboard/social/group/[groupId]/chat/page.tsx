import { redirect } from "next/navigation";

export default async function LegacyGroupChatPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  redirect(`/study-groups/${groupId}?tab=chat`);
}
