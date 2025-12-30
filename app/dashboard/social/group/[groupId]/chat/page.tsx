import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getGroupData } from "../../../actions";
import {
  ChatWindow,
  type Conversation,
  type User,
} from "../../../_components/ChatWindow";

export default async function GroupChatPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  const group = await getGroupData(groupId);

  if (!group || !group.conversation) {
    redirect(`/dashboard/social/group/${groupId}`);
  }

  // No need to map manually anymore, getGroupData returns the correct structure
  const initialConversation = group.conversation;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <ChatWindow
        initialConversation={initialConversation as unknown as Conversation}
        currentUser={session.user as unknown as User}
        isGroupChat={true}
        title={group.name}
        image={group.image}
      />
    </div>
  );
}
