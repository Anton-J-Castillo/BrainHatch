"use server";

import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { TradeItem } from "@/app/dashboard/social/types";

export type { TradeItem };

const RARITY_MULTIPLIERS: Record<string, number> = {
  Common: 1,
  Uncommon: 1.5,
  Rare: 2,
  Epic: 3,
  Legendary: 5,
  Mythic: 8,
  Secret: 15,
};

const BASE_PET_VALUES: Record<string, number> = {
  Common: 100,
  Uncommon: 250,
  Rare: 500,
  Epic: 1000,
  Legendary: 2500,
  Mythic: 5000,
  Secret: 10000,
};

export async function calculateItemValue(item: {
  price: number | null;
  type: string;
  badgeText: string | null;
}) {
  if (item.type === "PET") {
    const rarity = item.badgeText || "Common";
    const multiplier = RARITY_MULTIPLIERS[rarity] || 1;
    const baseValue = item.price || BASE_PET_VALUES[rarity] || 100;
    return Math.round(baseValue * multiplier);
  }
  return item.price || 0;
}

async function getSession() {
  return await auth.api.getSession({
    headers: await headers(),
  });
}

export async function getFriendsForTrading() {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  const friendships = await prisma.friendship.findMany({
    where: {
      OR: [{ userId: session.user.id }, { friendId: session.user.id }],
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      friend: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  return friendships.map((f) => {
    const friend = f.userId === session.user.id ? f.friend : f.user;
    return friend;
  });
}

export async function getUserInventoryForTrading(userId?: string) {
  const session = await getSession();
  const targetId = userId || session?.user?.id;
  if (!targetId) throw new Error("Unauthorized");

  const inventory = await prisma.userInventory.findMany({
    where: { userId: targetId },
    include: {
      item: true,
    },
  });

  return Promise.all(
    inventory.map(async (inv) => ({
      inventoryId: inv.id,
      itemId: inv.item.id,
      name: inv.item.name,
      imageUrl: inv.item.imageUrl,
      type: inv.item.type,
      rarity: inv.item.type === "PET" ? inv.item.badgeText : undefined,
      badgeText: inv.item.badgeText,
      badgeIcon: inv.item.badgeIcon,
      badgeConfig: inv.item.badgeConfig,
      value: await calculateItemValue(inv.item),
    })),
  ) as Promise<TradeItem[]>;
}

export async function createTrade(data: {
  receiverId: string;
  senderItems: TradeItem[];
  receiverItems: TradeItem[];
}) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  if (session.user.id === data.receiverId) {
    return { error: "You cannot trade with yourself" };
  }

  const senderValue = data.senderItems.reduce(
    (acc, item) => acc + item.value,
    0,
  );
  const receiverValue = data.receiverItems.reduce(
    (acc, item) => acc + item.value,
    0,
  );

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  try {
    const trade = await prisma.trade.create({
      data: {
        senderId: session.user.id,
        receiverId: data.receiverId,
        senderItems: data.senderItems as unknown as Prisma.InputJsonValue,
        receiverItems: data.receiverItems as unknown as Prisma.InputJsonValue,
        senderValue,
        receiverValue,
        expiresAt,
      },
    });

    revalidatePath("/dashboard/social");
    return { success: true, tradeId: trade.id };
  } catch (error) {
    console.error("Trade creation error:", error);
    return { error: "Failed to create trade" };
  }
}

export async function getIncomingTrades() {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  return await prisma.trade.findMany({
    where: {
      receiverId: session.user.id,
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOutgoingTrades() {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");

  return await prisma.trade.findMany({
    where: {
      senderId: session.user.id,
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
    include: {
      receiver: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function acceptTrade(tradeId: string) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  try {
    return await prisma.$transaction(async (tx) => {
      const trade = await tx.trade.findUnique({
        where: { id: tradeId },
      });

      if (!trade || trade.status !== "PENDING") {
        return { error: "Trade no longer available" };
      }

      if (trade.receiverId !== session.user.id) {
        return { error: "Unauthorized" };
      }

      const senderItems = trade.senderItems as unknown as TradeItem[];
      const receiverItems = trade.receiverItems as unknown as TradeItem[];

      // Validate all items still exist in respective inventories
      for (const item of senderItems) {
        const inv = await tx.userInventory.findFirst({
          where: { id: item.inventoryId, userId: trade.senderId },
        });
        if (!inv)
          return {
            error: `Item ${item.name} is no longer in sender's inventory`,
          };
      }

      for (const item of receiverItems) {
        const inv = await tx.userInventory.findFirst({
          where: { id: item.inventoryId, userId: trade.receiverId },
        });
        if (!inv)
          return { error: `Item ${item.name} is no longer in your inventory` };
      }

      // Execute transfers
      for (const item of senderItems) {
        await tx.userInventory.update({
          where: { id: item.inventoryId },
          data: { userId: trade.receiverId, equipped: false },
        });
      }

      for (const item of receiverItems) {
        await tx.userInventory.update({
          where: { id: item.inventoryId },
          data: { userId: trade.senderId, equipped: false },
        });
      }

      // Update trade status
      await tx.trade.update({
        where: { id: tradeId },
        data: { status: "ACCEPTED" },
      });

      revalidatePath("/dashboard/settings");
      revalidatePath("/dashboard/social");
      return { success: true };
    });
  } catch (error) {
    console.error("Trade acceptance error:", error);
    return { error: "Failed to complete trade" };
  }
}

export async function declineTrade(tradeId: string) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  await prisma.trade.update({
    where: {
      id: tradeId,
      receiverId: session.user.id,
    },
    data: { status: "DECLINED" },
  });

  revalidatePath("/dashboard/social");
  return { success: true };
}

export async function cancelTrade(tradeId: string) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  await prisma.trade.update({
    where: {
      id: tradeId,
      senderId: session.user.id,
    },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/dashboard/social");
  return { success: true };
}

export async function createCounterOffer(
  originalTradeId: string,
  data: {
    senderItems: TradeItem[];
    receiverItems: TradeItem[];
  },
) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  const originalTrade = await prisma.trade.findUnique({
    where: { id: originalTradeId },
  });

  if (!originalTrade) return { error: "Original trade not found" };

  // When countering, the original receiver becomes the new sender
  if (originalTrade.receiverId !== session.user.id) {
    return { error: "Unauthorized" };
  }

  // Declining the original trade
  await prisma.trade.update({
    where: { id: originalTradeId },
    data: { status: "DECLINED" },
  });

  const senderValue = data.senderItems.reduce(
    (acc, item) => acc + item.value,
    0,
  );
  const receiverValue = data.receiverItems.reduce(
    (acc, item) => acc + item.value,
    0,
  );

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const trade = await prisma.trade.create({
    data: {
      senderId: session.user.id,
      receiverId: originalTrade.senderId,
      senderItems: data.senderItems as unknown as Prisma.InputJsonValue,
      receiverItems: data.receiverItems as unknown as Prisma.InputJsonValue,
      senderValue,
      receiverValue,
      expiresAt,
      isCounterOffer: true,
      originalTradeId: originalTradeId,
    },
  });

  revalidatePath("/dashboard/social");
  return { success: true, tradeId: trade.id };
}
