"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const TWO_WEEKS_IN_MS = 14 * 24 * 60 * 60 * 1000;

export async function checkNameAvailability(
  name: string,
  currentUserId: string,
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
          (TWO_WEEKS_IN_MS - timeSinceLastChange) / (24 * 60 * 60 * 1000),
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

export async function updateProfileBio(userId: string, bio: string) {
  try {
    if (bio.length > 500) {
      return {
        success: false,
        error: "Bio must be less than 500 characters",
      };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { bio: bio.trim() },
    });

    revalidatePath("/profile");
    revalidatePath(`/dashboard/user/${userId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile bio:", error);
    return {
      success: false,
      error: "Failed to update bio",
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
        bio: true,
        usernameEffect: true,
        equippedProfileTheme: true,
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

export async function getPublicProfileData(userId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const [
      user,
      tutor,
      createdCourses,
      studyGroups,
      friendship,
      sentRequest,
      receivedRequest,
      enrolledCount,
      completedCount,
      questProgress,
      userPets,
    ] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          image: true,
          bio: true,
          role: true,
          canCreateCourses: true,
          equippedBadgeIds: true,
          usernameEffect: true,
          equippedBannerId: true,
          equippedBorderId: true,
          equippedProfileTheme: true,
          xp: true,
          level: true,
          timeSpent: true,
          equippedPetId: true,
        },
      }),
      prisma.tutorProfile.findUnique({
        where: { userId, status: "APPROVED" },
        select: { id: true },
      }),
      prisma.course.findMany({
        where: { userId, status: "Published" },
        select: {
          id: true,
          title: true,
          smallDescription: true,
          fileKey: true,
          price: true,
          duration: true,
          level: true,
          category: true,
          slug: true,
          type: true,
          user: {
            select: {
              name: true,
              image: true,
              bio: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.studyGroup.findMany({
        where: {
          OR: [
            { isPublic: true, members: { some: { userId } } },
            { members: { some: { userId } } },
          ],
        },
        select: {
          id: true,
          name: true,
          image: true,
          isPublic: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      session
        ? prisma.friendship.findUnique({
            where: {
              userId_friendId: {
                userId: session.user.id,
                friendId: userId,
              },
            },
          })
        : null,
      session
        ? prisma.friendRequest.findUnique({
            where: {
              senderId_receiverId: {
                senderId: session.user.id,
                receiverId: userId,
              },
            },
          })
        : null,
      session
        ? prisma.friendRequest.findUnique({
            where: {
              senderId_receiverId: {
                senderId: userId,
                receiverId: session.user.id,
              },
            },
          })
        : null,
      prisma.enrollment.count({
        where: { userId },
      }),
      prisma.lessonProgress.count({
        where: { userId, completed: true },
      }),
      prisma.userQuestProgress.findMany({
        where: { userId },
        include: { quest: true },
      }),
      prisma.userInventory.findMany({
        where: {
          userId,
          item: {
            type: "PET",
          },
        },
        select: {
          item: {
            select: {
              id: true,
              name: true,
              imageUrl: true,
              badgeText: true, // Rarity stored here
            },
          },
        },
      }),
    ]);

    // Fetch equipped cosmetics
    const equippedBadges =
      user?.equippedBadgeIds && user.equippedBadgeIds.length > 0
        ? await prisma.shopItem.findMany({
            where: { id: { in: user.equippedBadgeIds } },
            select: {
              id: true,
              imageUrl: true,
              badgeText: true,
              badgeIcon: true,
              badgeConfig: true,
            },
          })
        : [];

    const equippedBanner = user?.equippedBannerId
      ? await prisma.shopItem.findUnique({
          where: { id: user.equippedBannerId },
          select: {
            id: true,
            imageUrl: true,
          },
        })
      : null;

    const equippedBorder = user?.equippedBorderId
      ? await prisma.shopItem.findUnique({
          where: { id: user.equippedBorderId },
          select: {
            id: true,
            imageUrl: true,
          },
        })
      : null;

    // Fetch equipped username effect
    let effectIdToFetch = user?.usernameEffect;
    if (user?.usernameEffect) {
      try {
        const parsed = JSON.parse(user.usernameEffect);
        if (parsed && typeof parsed === "object" && parsed.effectId) {
          effectIdToFetch = parsed.effectId;
        }
      } catch {
        // Legacy raw ID
      }
    }

    const equippedUsernameEffect = effectIdToFetch
      ? await prisma.shopItem.findUnique({
          where: { id: effectIdToFetch },
          select: {
            id: true,
            badgeConfig: true,
          },
        })
      : null;

    // Fetch equipped theme
    const equippedTheme = user?.equippedProfileTheme
      ? await prisma.shopItem.findUnique({
          where: { id: user.equippedProfileTheme },
          select: {
            id: true,
            badgeConfig: true,
          },
        })
      : null;

    // Fetch equipped pet
    const equippedPet = user?.equippedPetId
      ? await prisma.shopItem.findUnique({
          where: { id: user.equippedPetId },
          select: {
            id: true,
            imageUrl: true,
            name: true,
            type: true,
          },
        })
      : null;

    return {
      user: {
        ...user,
        usernameEffect: equippedUsernameEffect?.badgeConfig
          ? JSON.stringify(equippedUsernameEffect.badgeConfig)
          : null,
      },
      tutor,
      createdCourses,
      studyGroups,
      equippedBadges,
      equippedBanner,
      equippedBorder,
      equippedTheme:
        (equippedTheme?.badgeConfig as Record<string, unknown>) || null,
      equippedPet,
      friendshipStatus: {
        isFriend: !!friendship,
        hasSentRequest: sentRequest?.status === "PENDING",
        hasReceivedRequest: receivedRequest?.status === "PENDING",
        receivedRequestId:
          receivedRequest?.status === "PENDING" ? receivedRequest.id : null,
      },
      isOwnProfile: session?.user.id === userId,
      enrolledCoursesCount: enrolledCount,
      completedLessonsCount: completedCount,
      questProgress: questProgress,
      pets: userPets.map((p) => p.item),
    };
  } catch (error) {
    console.error("Failed to fetch public profile data:", error);
    return {
      user: null,
      tutor: null,
      createdCourses: [],
      studyGroups: [],
      enrolledCoursesCount: 0,
      completedLessonsCount: 0,
      questProgress: [],
      pets: [],
    };
  }
}

export async function updateProfileTheme(userId: string, theme: string) {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { equippedProfileTheme: theme },
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile theme:", error);
    return { success: false, error: "Failed to update profile theme" };
  }
}
