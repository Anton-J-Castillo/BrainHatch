"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type PackResult = {
  success: boolean;
  item?: {
    id: string; // The ShopItem ID
    name: string;
    imageUrl: string;
    rarity?: string;
  };
  error?: string;
};

export async function purchaseAndOpenPack(packId: string): Promise<PackResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, brainPoints: true },
  });

  if (!user) {
    return { success: false, error: "User not found" };
  }

  const packItem = await prisma.shopItem.findUnique({
    where: { id: packId },
  });

  if (!packItem || packItem.type !== "PET_PACK") {
    return { success: false, error: "Pack not found" };
  }

  if (user.brainPoints < packItem.price) {
    return { success: false, error: "Insufficient funds" };
  }

  // Parse pack content
  // Expected format: [{ itemId: "...", chance: 0.5 }, { itemId: "...", chance: 0.3 }, ...]
  // chance should be between 0 and 1
  const packContent =
    (packItem.packContent as { itemId: string; chance: number }[]) || [];

  if (packContent.length === 0) {
    return { success: false, error: "This pack is empty!" };
  }

  // Determine reward
  const random = Math.random();
  let cumulativeChance = 0;
  let selectedItemId: string | null = null;

  // Normalize chances if they don't sum to 1? Or just assume they do?
  // Let's assume user configured them to sum to 1 or less.
  // If they define precise drop rates, we iterate.

  for (const entry of packContent) {
    cumulativeChance += entry.chance;
    if (random <= cumulativeChance) {
      selectedItemId = entry.itemId;
      break;
    }
  }

  // If floating point math weirdness or sum < 1, defaults to last item or a fallback?
  // User asked for specific pets. Let's strictly select one.
  // If no item selected (e.g. sum < 1 and random was high), we might return nothing or the common item.
  // For safety, let's pick the last one if nothing matched (fallback).
  if (!selectedItemId) {
    selectedItemId = packContent[packContent.length - 1].itemId;
  }

  const rewardItem = await prisma.shopItem.findUnique({
    where: { id: selectedItemId },
  });

  if (!rewardItem) {
    return { success: false, error: "Reward item data error" };
  }

  try {
    // Transaction: Deduct BP, Add Item to Inventory
    await prisma.$transaction(async (tx) => {
      // Deduct Price
      await tx.user.update({
        where: { id: user.id },
        data: { brainPoints: { decrement: packItem.price } },
      });

      // Add to Inventory (allow duplicates? Inventory schema usually allows multiple rows for same item if they are distinct instances,
      // but here we just have UserInventory linking User and Item.
      // Existing usage check: `equip-actions.ts` checks `findFirst` so it might allow duplicates.
      // Let's check `UserInventory` unique constraints.
      // `@@index([userId])`, `@@index([itemId])`. No unique constraint on `[userId, itemId]`.
      // So duplicates are allowed (creating multiple rows).
      // However, usually for cosmetics you want unique.
      // BUT for pets/collectables, maybe duplicates are okay?
      // User said "collectible", usually implies one of each or leveling up.
      // Re-reading: "new cosmetic/collectible". "inventory cosmetics tab".
      // If I get a duplicate, it's wasted?
      // Let's prevent duplicates for now to be safe/nice, OR convert to coins.
      // Schema doesn't enforce uniqueness.
      // Let's just add it. If they have 2 dogs, they have 2 dogs.

      await tx.userInventory.create({
        data: {
          userId: user.id,
          itemId: rewardItem.id,
        },
      });
    });

    revalidatePath("/dashboard/shop");
    revalidatePath("/dashboard/settings"); // inventory
    revalidatePath("/profile");

    return {
      success: true,
      item: {
        id: rewardItem.id,
        name: rewardItem.name,
        imageUrl: rewardItem.imageUrl,
        // You might want to pass back chance or rarity label if we had it
      },
    };
  } catch (err) {
    console.error("Pack opening error:", err);
    return { success: false, error: "Transaction failed" };
  }
}
