"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function purchaseItem(itemId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return { error: "Unauthorized" };

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: session.user.id },
      });
      const item = await tx.shopItem.findUnique({
        where: { id: itemId },
      });

      if (!user || !item) throw new Error("Item or User not found");

      // Check if already owned
      const existing = await tx.userInventory.findFirst({
        where: { userId: user.id, itemId: item.id },
      });
      if (existing) throw new Error("You already own this item");

      // Check balance
      if (user.brainPoints < item.price) {
        throw new Error("Insufficient Brain Points");
      }

      // Deduct points
      await tx.user.update({
        where: { id: user.id },
        data: { brainPoints: { decrement: item.price } },
      });

      // Add to inventory
      await tx.userInventory.create({
        data: {
          userId: user.id,
          itemId: item.id,
        },
      });

      return { success: true };
    });

    revalidatePath("/dashboard/shop");
    revalidatePath("/dashboard"); // Update header points if necessary
    return result;
  } catch (error) {
    // console.error(error);
    const msg = error instanceof Error ? error.message : "Transaction failed";
    return { error: msg };
  }
}
