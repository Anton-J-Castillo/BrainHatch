"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function searchUsers(query: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return [];

  return await prisma.user.findMany({
    where: {
      AND: [
        { id: { not: session.user.id } },
        {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
          ],
        },
      ],
    },
    select: {
      id: true,
      name: true,
      image: true,
      sentFriendRequests: {
        where: { receiverId: session.user.id },
      },
      receivedFriendRequests: {
        where: { senderId: session.user.id },
      },
      friendships: {
        where: { friendId: session.user.id },
      },
      friendshipsOf: {
        where: { userId: session.user.id },
      },
    },
    take: 10,
  });
}

export async function sendFriendRequest(receiverId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    await prisma.friendRequest.create({
      data: {
        senderId: session.user.id,
        receiverId: receiverId,
        status: "PENDING",
      },
    });

    revalidatePath("/dashboard/social");
    return { success: true };
  } catch {
    return { error: "Failed to send request" };
  }
}

export async function acceptFriendRequest(requestId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const request = await prisma.friendRequest.findUnique({
      where: { id: requestId },
    });

    if (!request || request.receiverId !== session.user.id) {
      return { error: "Request not found" };
    }

    await prisma.$transaction([
      prisma.friendRequest.update({
        where: { id: requestId },
        data: { status: "ACCEPTED" },
      }),
      prisma.friendship.createMany({
        data: [
          { userId: request.senderId, friendId: request.receiverId },
          { userId: request.receiverId, friendId: request.senderId },
        ],
      }),
    ]);

    revalidatePath("/dashboard/social");
    return { success: true };
  } catch {
    return { error: "Failed to accept request" };
  }
}

export async function getSocialData() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const [friends, incomingRequests, sentRequests, conversations] =
    await Promise.all([
      prisma.friendship.findMany({
        where: { userId: session.user.id },
        include: {
          friend: {
            select: { id: true, name: true, image: true },
          },
        },
      }),
      prisma.friendRequest.findMany({
        where: { receiverId: session.user.id, status: "PENDING" },
        include: {
          sender: {
            select: { id: true, name: true, image: true },
          },
        },
      }),
      prisma.friendRequest.findMany({
        where: { senderId: session.user.id, status: "PENDING" },
      }),
      prisma.conversation.findMany({
        where: {
          members: { some: { userId: session.user.id } },
        },
        include: {
          members: {
            include: {
              user: {
                select: { id: true, name: true, image: true },
              },
            },
          },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

  // Add unread check
  const conversationsWithUnread = conversations.map((conv) => {
    const myMember = conv.members.find((m) => m.userId === session.user.id);
    const lastMessage = conv.messages[0];
    const hasUnread = lastMessage
      ? new Date(lastMessage.createdAt) > new Date(myMember?.lastReadAt || 0)
      : false;

    return { ...conv, hasUnread };
  });

  return {
    friends,
    incomingRequests,
    sentRequests,
    conversations: conversationsWithUnread,
  };
}

export async function removeFriend(friendId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    await prisma.$transaction([
      prisma.friendship.deleteMany({
        where: {
          OR: [
            { userId: session.user.id, friendId },
            { userId: friendId, friendId: session.user.id },
          ],
        },
      }),
      // Also delete any existing friend requests
      prisma.friendRequest.deleteMany({
        where: {
          OR: [
            { senderId: session.user.id, receiverId: friendId },
            { senderId: friendId, receiverId: session.user.id },
          ],
        },
      }),
    ]);

    revalidatePath("/dashboard/social");
    return { success: true };
  } catch {
    return { error: "Failed to remove friend" };
  }
}

export async function getOrCreateConversation(participantId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };
  if (participantId === session.user.id)
    return { error: "Cannot chat with yourself" };

  try {
    // Check if direct conversation already exists
    const existing = await prisma.conversation.findFirst({
      where: {
        AND: [
          { members: { some: { userId: session.user.id } } },
          { members: { some: { userId: participantId } } },
        ],
      },
    });

    if (existing) return { success: true, conversationId: existing.id };

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        members: {
          create: [{ userId: session.user.id }, { userId: participantId }],
        },
      },
    });

    revalidatePath("/dashboard/social");
    return { success: true, conversationId: conversation.id };
  } catch {
    return { error: "Failed to start conversation" };
  }
}

export async function getConversation(chatId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  try {
    const conversation = await prisma.conversation.findUnique({
      where: { id: chatId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: {
              select: { id: true, name: true, image: true },
            },
          },
        },
      },
    });

    if (!conversation) {
      console.log(`[getConversation] Conversation not found for ID: ${chatId}`);
      return null;
    }

    // Security check
    const isMember = conversation.members.some(
      (m) => m.userId === session.user.id
    );
    if (!isMember) {
      console.log(
        `[getConversation] Security check failed. User ${
          session.user.id
        } is NOT a member of conversation ${chatId}. Members IDs: ${conversation.members
          .map((m) => m.userId)
          .join(", ")}`
      );
      return null;
    }

    // Mark as read
    await prisma.conversationMember.update({
      where: {
        conversationId_userId: {
          conversationId: chatId,
          userId: session.user.id,
        },
      },
      data: { lastReadAt: new Date() },
    });

    return conversation;
  } catch (error) {
    console.error(`[getConversation] ERROR for chatId ${chatId}:`, error);
    return null;
  }
}

export async function sendMessage(chatId: string, content: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const message = await prisma.message.create({
      data: {
        content,
        conversationId: chatId,
        senderId: session.user.id,
      },
    });

    // Update conversation updatedAt for sorting
    await prisma.conversation.update({
      where: { id: chatId },
      data: { updatedAt: new Date() },
    });

    revalidatePath(`/dashboard/social/chat/${chatId}`);
    return { success: true, message };
  } catch {
    return { error: "Failed to send message" };
  }
}

export async function markAsRead(chatId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    await prisma.conversationMember.update({
      where: {
        conversationId_userId: {
          conversationId: chatId,
          userId: session.user.id,
        },
      },
      data: { lastReadAt: new Date() },
    });
    return { success: true };
  } catch {
    return { error: "Failed to mark as read" };
  }
}

export async function createStudyGroup(data: {
  name: string;
  description: string;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.create({
      data: {
        name: data.name,
        description: data.description,
        members: {
          create: {
            userId: session.user.id,
            role: "ADMIN",
          },
        },
      },
    });

    revalidatePath("/dashboard/social");
    return { success: true, groupId: group.id };
  } catch {
    return { error: "Failed to create study group" };
  }
}
