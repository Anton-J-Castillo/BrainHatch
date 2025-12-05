"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const TWO_WEEKS_IN_MS = 14 * 24 * 60 * 60 * 1000;

export async function checkNameAvailability(
  name: string,
  currentUserId: string
) {
  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
        id: {
          not: currentUserId,
        },
      },
    });

    return {
      available: !existingUser,
      message: existingUser
        ? "This name is already taken"
        : "Name is available",
    };
  } catch (error) {
    console.error("Failed to check name availability:", error);
    return {
      available: false,
      message: "Failed to check name availability",
    };
  }
}

export async function updateProfileName(userId: string, newName: string) {
  try {
    // Validate name length
    if (newName.trim().length < 2) {
      return {
        success: false,
        error: "Name must be at least 2 characters long",
      };
    }

    if (newName.trim().length > 50) {
      return {
        success: false,
        error: "Name must be less than 50 characters",
      };
    }

    // Check if name is unique
    const availabilityCheck = await checkNameAvailability(newName, userId);
    if (!availabilityCheck.available) {
      return {
        success: false,
        error: availabilityCheck.message,
      };
    }

    // Get user's last name change
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lastNameChange: true },
    });

    if (!user) {
      return {
        success: false,
        error: "User not found",
      };
    }

    // Check rate limit (2 weeks)
    if (user.lastNameChange) {
      const timeSinceLastChange =
        Date.now() - new Date(user.lastNameChange).getTime();
      if (timeSinceLastChange < TWO_WEEKS_IN_MS) {
        const daysRemaining = Math.ceil(
          (TWO_WEEKS_IN_MS - timeSinceLastChange) / (24 * 60 * 60 * 1000)
        );
        return {
          success: false,
          error: `You can change your name again in ${daysRemaining} day${
            daysRemaining !== 1 ? "s" : ""
          }`,
        };
      }
    }

    // Update name and lastNameChange timestamp
    await prisma.user.update({
      where: { id: userId },
      data: {
        name: newName.trim(),
        lastNameChange: new Date(),
      },
    });

    // Revalidate all pages that display user name
    revalidatePath("/", "layout"); // Revalidate root layout (includes Navbar)
    revalidatePath("/profile");
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    revalidatePath("/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile name:", error);
    return {
      success: false,
      error: "Failed to update name",
    };
  }
}

export async function updateProfileImage(userId: string, imageUrl: string) {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        image: imageUrl,
      },
    });

    // Revalidate all pages that display user profile data
    revalidatePath("/", "layout"); // Revalidate root layout (includes Navbar)
    revalidatePath("/profile");
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    revalidatePath("/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile image:", error);
    return {
      success: false,
      error: "Failed to update profile image",
    };
  }
}

export async function getUserProfile(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        lastNameChange: true,
      },
    });

    return user;
  } catch (error) {
    console.error("Failed to fetch user profile:", error);
    return null;
  }
}

export async function getTimeUntilNextNameChange(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lastNameChange: true },
    });

    if (!user || !user.lastNameChange) {
      return { canChange: true, daysRemaining: 0 };
    }

    const timeSinceLastChange =
      Date.now() - new Date(user.lastNameChange).getTime();
    const timeRemaining = TWO_WEEKS_IN_MS - timeSinceLastChange;

    if (timeRemaining <= 0) {
      return { canChange: true, daysRemaining: 0 };
    }

    const daysRemaining = Math.ceil(timeRemaining / (24 * 60 * 60 * 1000));
    return { canChange: false, daysRemaining };
  } catch (error) {
    console.error("Failed to check name change availability:", error);
    return { canChange: false, daysRemaining: 14 };
  }
}
