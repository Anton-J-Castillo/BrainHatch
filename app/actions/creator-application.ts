"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { emitNotification } from "@/app/actions/notifications";

const applicationSchema = z.object({
  bio: z.string().min(50, "Bio must be at least 50 characters"),
  skills: z.string().min(1, "Please enter at least one skill"),
  contactInfo: z.string().min(5, "Contact info is required"),
  age: z.coerce.number().min(14, "You must be at least 14 years old").max(100),
});

export async function submitCreatorApplication(
  formData: z.infer<typeof applicationSchema>
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      error: "Unauthorized",
      success: false,
    };
  }

  const validatedFields = applicationSchema.safeParse(formData);

  if (!validatedFields.success) {
    return {
      error: "Invalid fields",
      success: false,
    };
  }

  const { bio, skills, contactInfo, age } = validatedFields.data;
  const skillsArray = skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  try {
    // Check for existing application
    const existing = await prisma.creatorApplication.findUnique({
      where: { userId: session.user.id },
    });

    if (existing) {
      await prisma.creatorApplication.update({
        where: { userId: session.user.id },
        data: {
          bio,
          skills: skillsArray,
          contactInfo,
          age,
          status: "PENDING",
        },
      });
    } else {
      await prisma.creatorApplication.create({
        data: {
          userId: session.user.id,
          bio,
          skills: skillsArray,
          contactInfo,
          age,
          status: "PENDING",
        },
      });
    }

    // Notify Admins
    // Fetch all admins
    const admins = await prisma.user.findMany({
      where: {
        role: "admin",
      },
    });

    // Create notifications for admins
    if (admins.length > 0) {
      const notificationsData = admins.map((admin) => ({
        id: `temp-${Date.now()}-${admin.id}`,
        userId: admin.id,
        type: "CREATOR_APPLICATION" as const,
        title: "New Creator Application",
        message: `${session.user.name} has applied to be a creator.`,
        link: "/admin/applications",
        read: false,
        createdAt: new Date(),
      }));

      await prisma.notification.createMany({
        data: notificationsData,
      });

      for (const notification of notificationsData) {
        await emitNotification(notification);
      }
    }

    revalidatePath("/dashboard/courses");
    return {
      success: true,
      message: "Application submitted successfully",
    };
  } catch (error) {
    console.error("Failed to submit application:", error);
    return {
      error: "Something went wrong",
      success: false,
    };
  }
}

export async function reviewCreatorApplication(
  applicationId: string,
  status: "APPROVED" | "REJECTED"
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return {
      error: "Unauthorized",
      success: false,
    };
  }

  try {
    const application = await prisma.creatorApplication.update({
      where: { id: applicationId },
      data: { status },
      include: { user: true },
    });

    if (status === "APPROVED") {
      await prisma.user.update({
        where: { id: application.userId },
        data: { canCreateCourses: true },
      });

      const notificationData = {
        userId: application.userId,
        type: "GLOBAL_ANNOUNCEMENT" as const, // Or a generic system notification
        title: "Creator Application Approved",
        message: "Congratulations! You have been approved as a course creator.",
        link: "/dashboard/courses",
        read: false,
        id: `temp-${Date.now()}-${application.userId}`,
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
    } else if (status === "REJECTED") {
      const notificationData = {
        userId: application.userId,
        type: "GLOBAL_ANNOUNCEMENT" as const,
        title: "Creator Application Update",
        message:
          "Your application to become a course creator was not approved at this time.",
        link: "/dashboard/courses",
        read: false,
        id: `temp-${Date.now()}-${application.userId}`,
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

    revalidatePath("/admin/applications");
    return {
      success: true,
      message: "Application reviewed successfully",
    };
  } catch (error) {
    console.error("Failed to review application:", error);
    return {
      error: "Failed to update application status",
      success: false,
    };
  }
}

export async function getPendingCreatorApplications() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "admin") {
    return [];
  }

  try {
    const applications = await prisma.creatorApplication.findMany({
      where: {
        status: "PENDING",
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return applications;
  } catch (error) {
    console.error("Failed to fetch creator applications:", error);
    return [];
  }
}
