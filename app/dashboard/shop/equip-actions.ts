"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

import { ShopItemType } from "@/lib/generated/prisma";

export async function equipItem(itemId: string, itemType: ShopItemType) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "Unauthorized" };
  }

  try {
    // Check if user owns the item
    const ownership = await prisma.userInventory.findFirst({
      where: {
        userId: session.user.id,
        itemId: itemId,
      },
    });

    if (!ownership) {
      return { error: "You don't own this item" };
    }

    // Handle badge array (max 5)
    if (itemType === "BADGE") {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { equippedBadgeIds: true },
      });

      const currentBadges = user?.equippedBadgeIds || [];

      // Check if already equipped
      if (currentBadges.includes(itemId)) {
        return { error: "Badge already equipped" };
      }

      // Check if at max capacity
      if (currentBadges.length >= 5) {
        return { error: "Maximum 5 badges can be equipped at once" };
      }

      await prisma.userInventory.update({
        where: { id: ownership.id },
        data: { equipped: true },
      });

      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          equippedBadgeIds: [...currentBadges, itemId],
        },
      });
    } else {
      // Handle single banner/theme/effect
      let updateData = {};
      if (itemType === "BANNER") {
        updateData = { equippedBannerId: itemId };
      } else if (itemType === "THEME") {
        updateData = { equippedProfileTheme: itemId };
      } else if (itemType === "USERNAME_EFFECT") {
        const item = await prisma.shopItem.findUnique({
          where: { id: itemId },
          select: { badgeConfig: true },
        });
        updateData = {
          usernameEffect: JSON.stringify({
            effectId: itemId,
            config: item?.badgeConfig || {},
          }),
        };
      } else if (itemType === "PET") {
        updateData = { equippedPetId: itemId };
      }

      // Reset existing items of same type in inventory
      await prisma.userInventory.updateMany({
        where: {
          userId: session.user.id,
          item: { type: itemType },
        },
        data: { equipped: false },
      });

      // Set new item as equipped in inventory
      await prisma.userInventory.update({
        where: { id: ownership.id },
        data: { equipped: true },
      });

      await prisma.user.update({
        where: { id: session.user.id },
        data: updateData,
      });
    }

    revalidatePath("/profile");
    revalidatePath("/dashboard/shop");
    return { success: true };
  } catch (error) {
    console.error("[equipItem] Error:", error);
    return { error: "Failed to equip item" };
  }
}

export async function unequipItem(itemType: ShopItemType, itemId?: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "Unauthorized" };
  }

  try {
    if (itemType === "BADGE" && itemId) {
      // Remove specific badge from array
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { equippedBadgeIds: true },
      });

      const currentBadges = user?.equippedBadgeIds || [];
      const updatedBadges = currentBadges.filter((id) => id !== itemId);

      await prisma.userInventory.updateMany({
        where: {
          userId: session.user.id,
          itemId: itemId,
        },
        data: { equipped: false },
      });

      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          equippedBadgeIds: updatedBadges,
        },
      });
    } else {
      // Unequip single items
      const updateData =
        itemType === "BANNER"
          ? { equippedBannerId: null }
          : itemType === "THEME"
            ? { equippedProfileTheme: null }
            : itemType === "USERNAME_EFFECT"
              ? { usernameEffect: null }
              : itemType === "PET"
                ? { equippedPetId: null }
                : {};

      await prisma.userInventory.updateMany({
        where: {
          userId: session.user.id,
          item: { type: itemType },
        },
        data: { equipped: false },
      });

      await prisma.user.update({
        where: { id: session.user.id },
        data: updateData,
      });
    }

    revalidatePath("/profile");
    revalidatePath("/dashboard/shop");
    return { success: true };
  } catch {
    return { error: "Failed to unequip item" };
  }
}

export async function setPrimaryBadge(badgeId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "Unauthorized" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { equippedBadgeIds: true },
    });

    const currentBadges = user?.equippedBadgeIds || [];

    if (!currentBadges.includes(badgeId)) {
      return { error: "Badge not equipped" };
    }

    // Move the selected badge to the first position
    const updatedBadges = [
      badgeId,
      ...currentBadges.filter((id) => id !== badgeId),
    ];

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        equippedBadgeIds: updatedBadges,
      },
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard/shop");
    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch {
    return { error: "Failed to set primary badge" };
  }
}
