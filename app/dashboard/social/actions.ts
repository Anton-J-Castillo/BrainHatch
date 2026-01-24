"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { cache } from "react";
import { emitNotification } from "@/app/actions/notifications";

import {
  GroupPermissions,
  Friend,
  IncomingRequest,
  Conversation,
  StudyGroup,
  SocialData,
  Trade,
} from "./types";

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
      email: true,
      image: true,
      usernameEffect: true,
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
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("getSocialData: Error getting session ->", error);
  }

  if (!session) return null;

  const [
    friends,
    incomingRequests,
    sentRequests,
    studyGroupsForSync,
    conversations,
    studyGroups,
    incomingTrades,
    outgoingTrades,
  ] = await Promise.all([
    // 0: Friends
    prisma.friendship.findMany({
      where: { userId: session.user.id },
      include: {
        friend: {
          select: {
            id: true,
            name: true,
            image: true,
            usernameEffect: true,
          },
        },
      },
    }),
    // 1: Incoming Friend Requests
    prisma.friendRequest.findMany({
      where: { receiverId: session.user.id, status: "PENDING" },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true,
            usernameEffect: true,
          },
        },
      },
    }),
    // 2: Sent Friend Requests
    prisma.friendRequest.findMany({
      where: { senderId: session.user.id, status: "PENDING" },
    }),
    // 3: Study Group Membership (for syncing chats)
    prisma.studyGroupMember.findMany({
      where: { userId: session.user.id },
      include: {
        studyGroup: {
          select: { id: true, conversationId: true },
        },
      },
    }),
    // 4: Conversations
    prisma.conversation.findMany({
      where: {
        members: { some: { userId: session.user.id } },
      },
      include: {
        studyGroup: true,
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                equippedBannerId: true,
                usernameEffect: true,
                equippedBadgeIds: true,
                inventory: {
                  select: {
                    item: {
                      select: {
                        id: true,
                        type: true,
                        imageUrl: true,
                      },
                    },
                  },
                },
              },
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
    // 5: Study Groups
    prisma.studyGroup.findMany({
      where: {
        members: { some: { userId: session.user.id } },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                usernameEffect: true,
              },
            },
          },
        },
        roles: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    // 6: Incoming Trades
    prisma.trade.findMany({
      where: {
        receiverId: session.user.id,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      include: {
        sender: {
          select: { id: true, name: true, image: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    // 7: Outgoing Trades
    prisma.trade.findMany({
      where: {
        senderId: session.user.id,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      include: {
        receiver: {
          select: { id: true, name: true, image: true },
        },
      },
      orderBy: { createdAt: "desc" },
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

  // Sync missing conversation memberships
  for (const membership of studyGroupsForSync) {
    if (membership.studyGroup.conversationId) {
      await prisma.conversationMember.upsert({
        where: {
          conversationId_userId: {
            conversationId: membership.studyGroup.conversationId,
            userId: session.user.id,
          },
        },
        create: {
          conversationId: membership.studyGroup.conversationId,
          userId: session.user.id,
        },
        update: {},
      });
    }
  }
  const typedStudyGroups = studyGroups.map((group) => ({
    ...group,
    roles: group.roles.map((role) => ({
      ...role,
      permissions: (role.permissions || {
        kick: false,
        manageRoles: false,
        editGroup: false,
      }) as unknown as GroupPermissions,
    })),
  }));

  return {
    friends: friends as unknown as Friend[],
    incomingRequests: incomingRequests as unknown as IncomingRequest[],
    sentRequests: sentRequests as unknown[],
    conversations: conversationsWithUnread as unknown as Conversation[],
    studyGroups: typedStudyGroups as StudyGroup[],
    incomingTrades: incomingTrades as unknown as Trade[],
    outgoingTrades: outgoingTrades as unknown as Trade[],
  } as SocialData;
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
              select: {
                id: true,
                name: true,
                image: true,
                usernameEffect: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                image: true,
                usernameEffect: true,
              },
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
      (m) => m.userId === session.user.id,
    );
    if (!isMember) {
      console.log(
        `[getConversation] Security check failed. User ${
          session.user.id
        } is NOT a member of conversation ${chatId}. Members IDs: ${conversation.members
          .map((m) => m.userId)
          .join(", ")}`,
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
  isPublic?: boolean;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.$transaction(async (tx) => {
      // 1. Create linked conversation
      const conversation = await tx.conversation.create({
        data: {
          name: data.name,
          isGroup: true,
          members: {
            create: { userId: session.user.id },
          },
        },
      });

      // 2. Create group with default roles
      const newGroup = await tx.studyGroup.create({
        data: {
          name: data.name,
          description: data.description,
          creatorId: session.user.id,
          conversationId: conversation.id,
          isPublic: data.isPublic || false,
          roles: {
            create: [
              {
                name: "Admin",
                order: 0,
                permissions: { kick: true, manageRoles: true, editGroup: true },
              },
              {
                name: "Member",
                order: 1,
                permissions: {
                  kick: false,
                  manageRoles: false,
                  editGroup: false,
                },
              },
            ],
          },
        },
        include: { roles: true },
      });

      // 3. Link creator as Admin member
      const adminRole = newGroup.roles.find((r) => r.name === "Admin");
      await tx.studyGroupMember.create({
        data: {
          studyGroupId: newGroup.id,
          userId: session.user.id,
          roleId: adminRole?.id,
        },
      });

      return newGroup;
    });

    revalidatePath("/dashboard/social");
    return { success: true, groupId: group.id };
  } catch (error) {
    console.error("[createStudyGroup] ERROR:", error);
    return { error: "Failed to create study group" };
  }
}

// --- Study Group Management ---

export async function kickGroupMember(groupId: string, targetUserId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      include: { members: true, roles: true },
    });

    if (!group) return { error: "Group not found" };

    // Security: Check if current user is creator or has 'kick' permission
    const myMember = group.members.find((m) => m.userId === session.user.id);
    const myRole = group.roles.find((r) => r.id === myMember?.roleId);

    const permissions =
      myRole?.permissions as unknown as GroupPermissions | null;
    const hasPermission =
      group.creatorId === session.user.id || permissions?.kick === true;

    if (!hasPermission) return { error: "Insufficient permissions" };
    if (targetUserId === group.creatorId)
      return { error: "Cannot kick creator" };

    await prisma.$transaction([
      prisma.studyGroupMember.delete({
        where: {
          studyGroupId_userId: {
            studyGroupId: groupId,
            userId: targetUserId,
          },
        },
      }),
      ...(group.conversationId
        ? [
            prisma.conversationMember.deleteMany({
              where: {
                conversationId: group.conversationId,
                userId: targetUserId,
              },
            }),
          ]
        : []),
    ]);

    revalidatePath(`/dashboard/social/group/${groupId}`);
    return { success: true };
  } catch (error) {
    console.error("[kickGroupMember] ERROR:", error);
    return { error: "Failed to kick member" };
  }
}

export async function updateGroupSettings(
  groupId: string,
  data: {
    name?: string;
    description?: string;
    image?: string;
    zoomLink?: string;
    isPublic?: boolean;
    events?: { title: string; date: string; description: string }[];
    resources?: { name: string; url: string; category: string }[];
  },
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
    });

    if (!group) return { error: "Group not found" };
    if (group.creatorId !== session.user.id) return { error: "Unauthorized" };

    await prisma.studyGroup.update({
      where: { id: groupId },
      data: {
        name: data.name,
        description: data.description,
        image: data.image,
        zoomLink: data.zoomLink,
        isPublic: data.isPublic,
        events: data.events,
        resources: data.resources,
      },
    });

    revalidatePath(`/dashboard/social/group/${groupId}`);
    revalidatePath("/dashboard/social");
    return { success: true };
  } catch (error) {
    console.error("[updateGroupSettings] ERROR:", error);
    return { error: "Failed to update settings" };
  }
}

export async function updateMemberRole(
  groupId: string,
  targetUserId: string,
  roleId: string,
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
    });

    if (!group) return { error: "Group not found" };
    if (group.creatorId !== session.user.id) return { error: "Unauthorized" };

    await prisma.studyGroupMember.update({
      where: {
        studyGroupId_userId: {
          studyGroupId: groupId,
          userId: targetUserId,
        },
      },
      data: { roleId },
    });

    revalidatePath(`/dashboard/social/group/${groupId}`);
    return { success: true };
  } catch (error) {
    console.error("[updateMemberRole] ERROR:", error);
    return { error: "Failed to update role" };
  }
}

export const getGroupData = cache(async (groupId: string) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                usernameEffect: true,
              },
            },
            role: true,
          },
        },
        roles: {
          orderBy: { order: "asc" },
        },
        conversation: {
          include: {
            members: {
              include: {
                user: {
                  select: { id: true, name: true, image: true },
                },
              },
            },
          },
        },
      },
    });

    if (!group) return null;

    // Security check: is user a member?
    const isMember = group.members.some((m) => m.userId === session.user.id);
    if (!isMember) return null;

    return group;
  } catch (error) {
    console.error("[getGroupData] ERROR:", error);
    return null;
  }
});

export async function getGroupMessages(groupId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return [];

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      select: {
        conversation: {
          select: {
            id: true,
            messages: {
              include: {
                sender: {
                  select: { id: true, name: true, image: true },
                },
              },
              orderBy: { createdAt: "desc" },
              take: 100,
            },
          },
        },
      },
    });

    if (!group?.conversation?.messages) return [];

    return group.conversation.messages.reverse();
  } catch (error) {
    console.error("[getGroupMessages] ERROR:", error);
    return [];
  }
}

// Get public study groups that the user is NOT a member of
export async function getPublicStudyGroups() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return [];

  try {
    const publicGroups = await prisma.studyGroup.findMany({
      where: {
        isPublic: true,
        members: {
          none: {
            userId: session.user.id,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        roles: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    const typedPublicGroups = publicGroups.map((group) => ({
      ...group,
      roles: group.roles.map((role) => ({
        ...role,
        permissions: (role.permissions || {
          kick: false,
          manageRoles: false,
          editGroup: false,
        }) as unknown as GroupPermissions,
      })),
    }));

    return typedPublicGroups as StudyGroup[];
  } catch (error) {
    console.error("[getPublicStudyGroups] ERROR:", error);
    return [];
  }
}

// Join a public study group
export async function joinStudyGroup(groupId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    // Verify the group is public
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      select: { isPublic: true },
    });

    if (!group || !group.isPublic) {
      return { error: "Group not found or not public" };
    }

    // Add user as a member in a transaction
    await prisma.$transaction(async (tx) => {
      await tx.studyGroupMember.create({
        data: {
          studyGroupId: groupId,
          userId: session.user.id,
        },
      });

      const linkedGroup = await tx.studyGroup.findUnique({
        where: { id: groupId },
        select: { conversationId: true },
      });

      if (linkedGroup?.conversationId) {
        await tx.conversationMember.upsert({
          where: {
            conversationId_userId: {
              conversationId: linkedGroup.conversationId,
              userId: session.user.id,
            },
          },
          create: {
            conversationId: linkedGroup.conversationId,
            userId: session.user.id,
          },
          update: {}, // Do nothing if already exists
        });
      }
    });

    revalidatePath("/dashboard/social");
    return { success: true };
  } catch {
    return { error: "Failed to join group" };
  }
}

// Search users for group invites (excluding current members)
export async function searchUsersForInvite(groupId: string, query: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return [];

  try {
    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: session.user.id } },
          {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
            ],
          },
          // Exclude users already in the group
          {
            studyGroups: {
              none: {
                studyGroupId: groupId,
              },
            },
          },
        ],
      },
      select: {
        id: true,
        name: true,
        image: true,
      },
      take: 10,
    });

    return users;
  } catch (error) {
    console.error("[searchUsersForInvite] ERROR:", error);
    return [];
  }
}

// Invite a user to a study group
export async function inviteToGroup(groupId: string, userId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    // Verify the user has permission to invite (is a member)
    const membership = await prisma.studyGroupMember.findUnique({
      where: {
        studyGroupId_userId: {
          studyGroupId: groupId,
          userId: session.user.id,
        },
      },
    });

    if (!membership) {
      return { error: "You are not a member of this group" };
    }

    // Add the user to the group and conversation in a transaction
    await prisma.$transaction(async (tx) => {
      await tx.studyGroupMember.create({
        data: {
          studyGroupId: groupId,
          userId: userId,
        },
      });

      const linkedGroup = await tx.studyGroup.findUnique({
        where: { id: groupId },
        select: { conversationId: true },
      });

      if (linkedGroup?.conversationId) {
        await tx.conversationMember.upsert({
          where: {
            conversationId_userId: {
              conversationId: linkedGroup.conversationId,
              userId: userId,
            },
          },
          create: {
            conversationId: linkedGroup.conversationId,
            userId: userId,
          },
          update: {},
        });
      }
    });

    // Optional: Create a notification for the invited user
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      select: { name: true },
    });

    if (group) {
      const notificationData = {
        userId: userId,
        type: "GLOBAL_ANNOUNCEMENT" as const,
        title: "Study Group Invitation",
        message: `You've been added to the study group "${group.name}"`,
        link: `/dashboard/social/group/${groupId}`,
        read: false,
        id: `temp-${Date.now()}-${userId}`,
        createdAt: new Date(),
      };

      await prisma.notification.create({
        data: {
          userId: notificationData.userId,
          type: notificationData.type,
          title: notificationData.title,
          message: notificationData.message,
          link: notificationData.link,
          read: notificationData.read,
        },
      });
      await emitNotification(notificationData);
    }

    revalidatePath("/dashboard/social");
    revalidatePath(`/dashboard/social/group/${groupId}/settings`);
    return { success: true };
  } catch {
    return { error: "Failed to invite user" };
  }
}

export async function deleteStudyGroup(groupId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      select: { creatorId: true, conversationId: true },
    });

    if (!group) return { error: "Group not found" };
    if (group.creatorId !== session.user.id)
      return { error: "Only the creator can delete the group" };

    await prisma.$transaction(async (tx) => {
      // 1. Delete the group (cascades to members, roles)
      await tx.studyGroup.delete({
        where: { id: groupId },
      });

      // 2. Delete linked conversation (cascades to members, messages)
      if (group.conversationId) {
        await tx.conversation.delete({
          where: { id: group.conversationId },
        });
      }
    });

    revalidatePath("/dashboard/social");
    return { success: true };
  } catch (error) {
    console.error("[deleteStudyGroup] ERROR:", error);
    return { error: "Failed to delete group" };
  }
}

export async function createGroupRole(groupId: string, name: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
      include: { members: true },
    });

    if (!group) return { error: "Group not found" };

    if (group.creatorId !== session.user.id) {
      return { error: "Only the creator can add roles" };
    }

    const maxOrderRole = await prisma.groupRole.findFirst({
      where: { studyGroupId: groupId },
      orderBy: { order: "desc" },
    });

    const newOrder = (maxOrderRole?.order || 0) + 1;

    const role = await prisma.groupRole.create({
      data: {
        name,
        studyGroupId: groupId,
        order: newOrder,
        permissions: {},
      },
    });

    revalidatePath(`/dashboard/social/group/${groupId}/settings`);
    return { success: true, role };
  } catch (error) {
    console.error(error);
    return { error: "Failed to create role" };
  }
}

export async function deleteGroupRole(groupId: string, roleId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
    });

    if (!group || group.creatorId !== session.user.id) {
      return { error: "Unauthorized" };
    }

    await prisma.groupRole.delete({
      where: { id: roleId },
    });

    revalidatePath(`/dashboard/social/group/${groupId}/settings`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Failed to delete role" };
  }
}

export async function updateRoleOrder(
  groupId: string,
  orderedRoleIds: string[],
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const group = await prisma.studyGroup.findUnique({
      where: { id: groupId },
    });

    if (!group || group.creatorId !== session.user.id) {
      return { error: "Unauthorized" };
    }

    await prisma.$transaction(
      orderedRoleIds.map((id, index) =>
        prisma.groupRole.update({
          where: { id },
          data: { order: index },
        }),
      ),
    );

    revalidatePath(`/dashboard/social/group/${groupId}/settings`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Failed to reorder roles" };
  }
}

export async function getLeaderboardData(
  category: "lessons" | "hours" | "social" | "tutors" | "level",
  timeRange: "weekly" | "monthly" | "all",
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return [];

  const now = new Date();
  let startDate: Date | undefined;

  if (timeRange === "weekly") {
    startDate = new Date(now.setDate(now.getDate() - 7));
  } else if (timeRange === "monthly") {
    startDate = new Date(now.setMonth(now.getMonth() - 1));
  }

  const whereClause = startDate ? { createdAt: { gte: startDate } } : {};
  const progressWhereClause = startDate
    ? { completedAt: { gte: startDate } }
    : {};

  try {
    if (category === "level") {
      const leaderboard = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          xp: true,
        },
        orderBy: [{ level: "desc" }, { xp: "desc" }],
        take: 10,
      });

      return leaderboard.map((u) => ({
        id: u.id,
        name: u.name,
        image: u.image,
        level: u.level,
        score: u.level,
      }));
    }

    if (category === "lessons") {
      const leaderboard = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          _count: {
            select: {
              lessonProgress: {
                where: {
                  completed: true,
                  ...progressWhereClause,
                },
              },
            },
          },
        },
        orderBy: {
          lessonProgress: {
            _count: "desc",
          },
        },
        take: 10,
      });

      return leaderboard.map((u) => ({
        id: u.id,
        name: u.name,
        image: u.image,
        level: u.level,
        score: u._count.lessonProgress,
      }));
    }

    if (category === "hours") {
      const leaderboard = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          timeSpent: true,
        },
        orderBy: {
          timeSpent: "desc",
        },
        take: 10,
      });

      return leaderboard.map((u) => ({
        id: u.id,
        name: u.name,
        image: u.image,
        level: u.level,
        score: u.timeSpent,
      }));
    }

    if (category === "social") {
      const leaderboard = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          image: true,
          level: true,
          _count: {
            select: {
              comments: {
                where: whereClause,
              },
            },
          },
        },
        orderBy: {
          comments: {
            _count: "desc",
          },
        },
        take: 10,
      });

      return leaderboard.map((u) => ({
        id: u.id,
        name: u.name,
        image: u.image,
        level: u.level,
        score: u._count.comments,
      }));
    }

    if (category === "tutors") {
      const tutors = await prisma.tutorProfile.findMany({
        where: {
          status: "APPROVED",
        },
        select: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              level: true,
            },
          },
          _count: {
            select: {
              requests: {
                where: whereClause,
              },
            },
          },
        },
        orderBy: {
          requests: {
            _count: "desc",
          },
        },
        take: 10,
      });

      return tutors.map((t) => ({
        id: t.user.id,
        name: t.user.name,
        image: t.user.image,
        level: t.user.level,
        score: t._count.requests,
      }));
    }
  } catch (error) {
    console.error("getLeaderboardData error:", error);
    return [];
  }

  return [];
}
