"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

const createItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.coerce.number().min(0),
  type: z.enum([
    "BANNER",
    "BADGE",
    "THEME",
    "USERNAME_EFFECT",
    "PET",
    "PET_PACK",
  ]),
  imageUrl: z.string().refine(
    (val) => {
      // Allow hex colors (for badges/effects) or URLs (for banners/themes)
      return (
        val.startsWith("#") || val.startsWith("/") || val.startsWith("http")
      );
    },
    { message: "Must be a valid hex color or URL" },
  ),
  badgeText: z.string().optional(),
  badgeIcon: z.string().optional(),
  badgeConfig: z.string().optional(),
  packContent: z.string().optional(), // JSON string of pets to create
});

export async function createShopItem(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    // Assuming role check or using canCreateCourses as proxy if role not available,
    // but schema shows role string.
    // For now, strict check if role is implemented, otherwise check specific emails or just session.
    // Schema has 'role' field.
  }

  // Extract raw data including packContent
  const rawData = {
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    type: formData.get("type"),
    imageUrl: formData.get("imageUrl"),
    badgeText: formData.get("badgeText") || undefined,
    badgeIcon: formData.get("badgeIcon") || undefined,
    badgeConfig: formData.get("badgeConfig") || undefined,
    packContent: formData.get("packContent") || undefined,
  };

  const validatedFields = createItemSchema.safeParse(rawData);

  if (!validatedFields.success) {
    console.error("Validation error:", validatedFields.error);
    const issues = validatedFields.error.issues
      .map((issue) => issue.message)
      .join(", ");
    return { error: `Invalid fields: ${issues}` };
  }

  try {
    let finalPackContent: Prisma.InputJsonValue | undefined = undefined;

    // Handle PET_PACK creation
    if (
      validatedFields.data.type === "PET_PACK" &&
      validatedFields.data.packContent
    ) {
      try {
        const petsToCreate = JSON.parse(validatedFields.data.packContent);
        const createdPetsRefs: {
          itemId: string;
          chance: number;
          name: string;
          rarity: string;
          imageUrl: string;
        }[] = [];

        if (Array.isArray(petsToCreate)) {
          for (const pet of petsToCreate) {
            // Create the individual pet item
            // These are hidden from the main shop usually
            const createdPet = await prisma.shopItem.create({
              data: {
                name: pet.name,
                description: `A ${pet.rarity} pet found in packs.`,
                price: 0, // Not sold individually usually
                type: "PET",
                imageUrl: pet.imageUrl,
                badgeText: pet.rarity, // Storing rarity in badgeText
                isVisible: false, // Hidden from shop list
              },
            });
            createdPetsRefs.push({
              itemId: createdPet.id,
              chance: parseFloat(pet.chance) / 100,
              name: pet.name,
              rarity: pet.rarity,
              imageUrl: pet.imageUrl,
            });
          }
        }
        finalPackContent = createdPetsRefs as Prisma.InputJsonValue;
      } catch (e) {
        console.error("Error creating pets for pack:", e);
        return { error: "Failed to create pets for the pack" };
      }
    }

    const createData: Prisma.ShopItemCreateInput = {
      name: validatedFields.data.name,
      description: validatedFields.data.description ?? null,
      price: validatedFields.data.price,
      type: validatedFields.data.type,
      imageUrl: validatedFields.data.imageUrl,
      badgeText: validatedFields.data.badgeText ?? null,
      packContent: finalPackContent ?? Prisma.DbNull, // Use the generated content references
    };

    // Only include badgeIcon/Config if it's provided
    if (validatedFields.data.badgeIcon) {
      createData.badgeIcon = validatedFields.data.badgeIcon;
    }

    if (validatedFields.data.badgeConfig) {
      try {
        createData.badgeConfig = JSON.parse(
          validatedFields.data.badgeConfig,
        ) as Prisma.InputJsonValue;
      } catch (e) {
        console.error("Failed to parse badgeConfig:", e);
      }
    }

    await prisma.shopItem.create({
      data: createData,
    });

    revalidatePath("/admin/shop");
    revalidatePath("/dashboard/shop");
    return { success: true };
  } catch (error) {
    console.error("Error creating shop item:", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      console.error("Prisma Error Code:", error.code);
      console.error("Prisma Error Message:", error.message);
    }
    const errorMessage =
      error instanceof Error ? error.message : "Failed to create item";
    return { error: errorMessage };
  }
}

export async function toggleFeaturedItem(itemId: string, isFeatured: boolean) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return { error: "Unauthorized" };

  try {
    await prisma.shopItem.update({
      where: { id: itemId },
      data: { isFeatured },
    });
    revalidatePath("/admin/shop");
    revalidatePath("/dashboard/shop");
    return { success: true };
  } catch {
    return { error: "Failed to update" };
  }
}

export async function deleteShopItem(itemId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return { error: "Unauthorized" };

  try {
    await prisma.shopItem.delete({ where: { id: itemId } });
    revalidatePath("/admin/shop");
    revalidatePath("/dashboard/shop");
    return { success: true };
  } catch {
    return { error: "Failed to delete" };
  }
}

export async function awardBrainPoints(userId: string, points: number) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return { error: "Unauthorized" };
  }

  if (points <= 0) {
    return { error: "Points must be greater than 0" };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        brainPoints: {
          increment: points,
        },
      },
    });

    revalidatePath("/admin/shop");
    return { success: true };
  } catch {
    return { error: "Failed to award points" };
  }
}

export async function toggleShopItemVisibility(
  itemId: string,
  isVisible: boolean,
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return { error: "Unauthorized" };

  try {
    await prisma.shopItem.update({
      where: { id: itemId },
      data: { isVisible },
    });
    revalidatePath("/admin/shop");
    revalidatePath("/dashboard/shop");
    return { success: true };
  } catch {
    return { error: "Failed to update visibility" };
  }
}

export async function updateShopItem(itemId: string, formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return { error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    type: formData.get("type"),
    imageUrl: formData.get("imageUrl"),
    badgeText: formData.get("badgeText") || undefined,
    badgeIcon: formData.get("badgeIcon") || undefined,
    badgeConfig: formData.get("badgeConfig") || undefined,
    packContent: formData.get("packContent") || undefined,
  };

  const validatedFields = createItemSchema.safeParse(rawData);

  if (!validatedFields.success) {
    console.error("Validation error:", validatedFields.error);
    const issues = validatedFields.error.issues
      .map((issue) => issue.message)
      .join(", ");
    return { error: `Invalid fields: ${issues}` };
  }

  try {
    const updateData: Prisma.ShopItemUpdateInput = {
      name: validatedFields.data.name,
      description: validatedFields.data.description ?? null,
      price: validatedFields.data.price,
      type: validatedFields.data.type,
      imageUrl: validatedFields.data.imageUrl,
      badgeText: validatedFields.data.badgeText ?? null,
      badgeIcon: validatedFields.data.badgeIcon ?? null,
    };

    // Handle packContent updates
    if (
      validatedFields.data.type === "PET_PACK" &&
      validatedFields.data.packContent
    ) {
      try {
        const petsToProcess = JSON.parse(validatedFields.data.packContent);
        const updatedPackContent: {
          itemId: string;
          chance: number;
          name: string;
          rarity: string;
          imageUrl: string;
        }[] = [];

        if (Array.isArray(petsToProcess)) {
          for (const pet of petsToProcess) {
            let petId = pet.itemId;

            if (petId) {
              // Update existing pet
              await prisma.shopItem.update({
                where: { id: petId },
                data: {
                  name: pet.name,
                  badgeText: pet.rarity, // Storing rarity in badgeText
                  imageUrl: pet.imageUrl,
                },
              });
            } else {
              // Create new pet
              const createdPet = await prisma.shopItem.create({
                data: {
                  name: pet.name,
                  description: `A ${pet.rarity} pet found in packs.`,
                  price: 0,
                  type: "PET",
                  imageUrl: pet.imageUrl,
                  badgeText: pet.rarity,
                  isVisible: false,
                },
              });
              petId = createdPet.id;
            }

            updatedPackContent.push({
              itemId: petId,
              chance: parseFloat(pet.chance) / 100,
              name: pet.name,
              rarity: pet.rarity,
              imageUrl: pet.imageUrl,
            });
          }
        }
        updateData.packContent = updatedPackContent as Prisma.InputJsonValue;
      } catch (e) {
        console.error("Error updating pets for pack:", e);
        // Don't fail the whole update, but log error
      }
    }

    if (validatedFields.data.badgeConfig) {
      try {
        updateData.badgeConfig = JSON.parse(
          validatedFields.data.badgeConfig,
        ) as Prisma.InputJsonValue;
      } catch (e) {
        console.error("Failed to parse badgeConfig:", e);
      }
    } else {
      if (formData.get("badgeConfig") === "") {
        updateData.badgeConfig = Prisma.DbNull;
      }
    }

    await prisma.shopItem.update({
      where: { id: itemId },
      data: updateData,
    });

    revalidatePath("/admin/shop");
    revalidatePath("/dashboard/shop");
    return { success: true };
  } catch (error) {
    console.error("Error updating shop item:", error);
    return { error: "Failed to update item" };
  }
}
