import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getConversation } from "../../actions";
import {
  ChatWindow,
  type Conversation,
  type User as ChatUser,
} from "../../_components/ChatWindow";
import { prisma } from "@/lib/db";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ chatId: string }>;
}) {
  const { chatId } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  console.log(
    `[ChatPage] Loading chatId: ${chatId}, User: ${session?.user?.id}`
  );

  if (!session) redirect("/login");

  const conversationData = await getConversation(chatId);

  if (!conversationData) {
    console.log(
      `[ChatPage] Redirecting: getConversation returned null for ${chatId}`
    );
    redirect("/dashboard/social?tab=chats");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { equippedBorderUrl: true },
  });

  const currentUser: ChatUser = {
    id: session.user.id,
    name: session.user.name,
    image: session.user.image ?? null,
    equippedBorderUrl: user?.equippedBorderUrl,
  };

  return (
    <div className="flex-1 flex flex-col">
      <ChatWindow
        initialConversation={conversationData as unknown as Conversation}
        currentUser={currentUser}
      />
    </div>
  );
}
