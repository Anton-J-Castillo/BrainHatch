import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getGroupData, getGroupMessages, markAsRead } from "../../../actions";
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

  // These will now run in parallel and getGroupData is cached!
  const [group, messages] = await Promise.all([
    getGroupData(groupId),
    getGroupMessages(groupId),
  ]);

  if (!group || !group.conversation) {
    redirect(`/dashboard/social/group/${groupId}`);
  }

  // Mark as read when page is loaded
  await markAsRead(group.conversation.id);

  const initialConversation = {
    ...group.conversation,
    messages,
  };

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
