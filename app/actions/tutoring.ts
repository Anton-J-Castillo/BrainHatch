"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { emitNotification } from "@/app/actions/notifications";

export async function applyToBeTutor(data: {
  userId: string;
  bio: string;
  subjects: string[];
  hourlyRate: number;
  qualifications?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  availability?: any;
}) {
  try {
    const existing = await prisma.tutorProfile.findUnique({
      where: { userId: data.userId },
    });

    // If they have an APPROVED profile, update it
    if (existing && existing.status === "APPROVED") {
      await prisma.tutorProfile.update({
        where: { userId: data.userId },
        data: {
          bio: data.bio,
          subjects: data.subjects,
          hourlyRate: data.hourlyRate,
          qualifications: data.qualifications,
          availability: data.availability || null,
        },
      });
      revalidatePath("/tutoring");
      revalidatePath(`/tutoring/${existing.id}`);
      return { success: true };
    }

    // Block if they have a PENDING application
    if (existing && existing.status === "PENDING") {
      return {
        success: false,
        error: "You have already applied to be a tutor.",
      };
    }

    // If they were rejected, delete the old application and let them reapply
    if (existing && existing.status === "REJECTED") {
      await prisma.tutorProfile.delete({
        where: { userId: data.userId },
      });
    }

    // Create new application
    await prisma.tutorProfile.create({
      data: {
        userId: data.userId,
        bio: data.bio,
        subjects: data.subjects,
        hourlyRate: data.hourlyRate,
        qualifications: data.qualifications,
        availability: data.availability || null,
        status: "PENDING",
      },
    });

    revalidatePath("/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to apply for tutor:", error);
    return { success: false, error: String(error) };
  }
}

export async function getTutors(filters?: {
  subject?: string;
  query?: string;
}) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {
      status: "APPROVED",
    };

    if (filters?.subject) {
      where.subjects = {
        has: filters.subject,
      };
    }

    if (filters?.query) {
      const queryFilter = {
        contains: filters.query,
        mode: "insensitive",
      };

      // Since we can't easily do partial match on string array content in Prisma findMany,
      // we'll focus on name matching and exact subject matching for the search query.
      where.OR = [
        { user: { name: queryFilter } },
        { subjects: { has: filters.query } }, // Exact subject match
      ];
    }

    const tutors = await prisma.tutorProfile.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return tutors;
  } catch (error) {
    console.error("Failed to fetch tutors:", error);
    return [];
  }
}

export async function getTutorProfile(tutorId: string) {
  try {
    const tutor = await prisma.tutorProfile.findUnique({
      where: { id: tutorId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
      },
    });
    return tutor;
  } catch (error) {
    console.error("Failed to fetch tutor profile:", error);
    return null;
  }
}

export async function getUserTutorProfile(userId: string) {
  try {
    const tutor = await prisma.tutorProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
      },
    });
    return tutor;
  } catch (error) {
    console.error("Failed to fetch user tutor profile:", error);
    return null;
  }
}

export async function requestTutoring(data: {
  tutorId: string;
  studentId: string;
  subject: string;
  message: string;
  bookedSlot: string;
  contactEmail?: string;
  contactPhone?: string;
}) {
  try {
    // Rate Limit Check: 1 PENDING request per 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const existingRequest = await prisma.tutoringRequest.findFirst({
      where: {
        tutorId: data.tutorId,
        studentId: data.studentId, // Ensure user can't spam same tutor
        status: "PENDING",
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    });

    if (existingRequest) {
      return {
        success: false,
        error:
          "You have a pending request with this tutor from the last 7 days. Please wait for a response.",
      };
    }

    const request = await prisma.tutoringRequest.create({
      data: {
        tutorId: data.tutorId,
        studentId: data.studentId,
        subject: data.subject,
        message: data.message,
        bookedSlot: data.bookedSlot,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        status: "PENDING",
      },
      include: {
        tutor: true,
        student: true,
      },
    });

    // Notify Tutor
    const notificationData = {
      userId: request.tutor.userId,
      type: "TUTORING_UPDATE" as const,
      title: "New Tutoring Request",
      message: `${request.student.name} requested a session for ${data.subject}.`,
      link: "/dashboard/tutoring",
      read: false,
      id: `temp-${Date.now()}-${request.tutor.userId}`,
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

    revalidatePath(`/tutoring/${data.tutorId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to request tutoring detailed:", error);
    return { success: false, error: `Failed to send request: ${error}` };
  }
}

export async function getTutorRequests(tutorId: string) {
  try {
    const requests = await prisma.tutoringRequest.findMany({
      where: { tutorId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return requests;
  } catch (error) {
    console.error("Failed to fetch tutor requests:", error);
    return [];
  }
}

export async function acceptTutoringRequest(requestId: string) {
  try {
    const request = await prisma.tutoringRequest.update({
      where: { id: requestId },
      data: { status: "ACCEPTED" },
      include: { tutor: { include: { user: true } } },
    });

    // Notify student
    const notificationData = {
      userId: request.studentId,
      type: "TUTORING_UPDATE" as const,
      title: "Tutoring Request Accepted",
      message: `${request.tutor.user.name} accepted your request for ${request.subject}.`,
      link: `/tutoring/${request.tutorId}`,
      read: false,
      id: `temp-${Date.now()}-${request.studentId}`,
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

    revalidatePath("/dashboard/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to accept request:", error);
    return { success: false, error: "Failed to accept request" };
  }
}

export async function declineTutoringRequest(requestId: string) {
  try {
    const request = await prisma.tutoringRequest.update({
      where: { id: requestId },
      data: { status: "DECLINED" },
      include: { tutor: { include: { user: true } } },
    });

    // Notify student
    const notificationData = {
      userId: request.studentId,
      type: "TUTORING_UPDATE" as const,
      title: "Tutoring Request Declined",
      message: `${request.tutor.user.name} declined your request for ${request.subject}.`,
      link: `/tutoring/${request.tutorId}`,
      read: false,
      id: `temp-${Date.now()}-${request.studentId}`,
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

    revalidatePath("/dashboard/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to decline request:", error);
    return { success: false, error: "Failed to decline request" };
  }
}

export async function deleteTutoringRequest(requestId: string) {
  try {
    await prisma.tutoringRequest.delete({
      where: { id: requestId },
    });
    revalidatePath("/dashboard/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete request:", error);
    return { success: false, error: "Failed to delete request" };
  }
}

export async function getAllSubjects() {
  try {
    const tutors = await prisma.tutorProfile.findMany({
      where: { status: "APPROVED" },
      select: { subjects: true },
    });

    const subjects = new Set<string>();
    tutors.forEach((t) => t.subjects.forEach((s) => subjects.add(s)));

    return Array.from(subjects).sort();
  } catch {
    return [];
  }
}

export async function getPendingTutors() {
  try {
    const tutors = await prisma.tutorProfile.findMany({
      where: { status: "PENDING" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return tutors;
  } catch (error) {
    console.error("Failed to fetch pending tutors:", error);
    return [];
  }
}

export async function approveTutor(tutorId: string) {
  try {
    await prisma.tutorProfile.update({
      where: { id: tutorId },
      data: { status: "APPROVED" },
    });
    revalidatePath("/admin/tutor-requests");
    revalidatePath("/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to approve tutor:", error);
    return { success: false, error: "Failed to approve tutor" };
  }
}

export async function rejectTutor(tutorId: string) {
  try {
    await prisma.tutorProfile.update({
      where: { id: tutorId },
      data: { status: "REJECTED" },
    });
    revalidatePath("/admin/tutor-requests");
    return { success: true };
  } catch (error) {
    console.error("Failed to reject tutor:", error);
    return { success: false, error: "Failed to reject tutor" };
  }
}

export async function deleteTutor(tutorId: string, message: string) {
  try {
    // Get tutor info before deleting
    const tutor = await prisma.tutorProfile.findUnique({
      where: { id: tutorId },
      include: { user: true },
    });

    if (!tutor) {
      return { success: false, error: "Tutor not found" };
    }

    // Delete the tutor profile
    await prisma.tutorProfile.delete({
      where: { id: tutorId },
    });

    // Send notification to the user
    const notificationData = {
      userId: tutor.userId,
      type: "GLOBAL_ANNOUNCEMENT" as const,
      title: "Tutor Profile Removed",
      message: message,
      read: false,
      id: `temp-${Date.now()}-${tutor.userId}`,
      createdAt: new Date(),
    };

    await prisma.notification.create({
      data: {
        userId: notificationData.userId,
        type: notificationData.type,
        title: notificationData.title,
        message: notificationData.message,
        read: notificationData.read,
      },
    });
    await emitNotification(notificationData);

    revalidatePath("/admin/manage-tutors");
    revalidatePath("/tutoring");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete tutor:", error);
    return { success: false, error: "Failed to delete tutor" };
  }
}
export async function submitTutorReview(data: {
  tutorId: string;
  studentId: string;
  rating: number;
  comment: string;
}) {
  try {
    const review = await prisma.tutorReview.create({
      data: {
        tutorId: data.tutorId,
        studentId: data.studentId,
        rating: data.rating,
        comment: data.comment,
      },
    });

    revalidatePath(`/tutoring/${data.tutorId}`);
    return { success: true, review };
  } catch (error) {
    console.error("Failed to submit review:", error);
    return { success: false, error: "Failed to submit review" };
  }
}

export async function getTutorReviews(tutorId: string) {
  try {
    const reviews = await prisma.tutorReview.findMany({
      where: { tutorId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return reviews;
  } catch (error) {
    console.error("Failed to fetch reviews:", error);
    return [];
  }
}

export async function markTutoringSuccess(requestId: string) {
  try {
    const request = await prisma.tutoringRequest.update({
      where: { id: requestId },
      data: { status: "COMPLETED" },
      include: { tutor: true },
    });

    // Mark as certified client
    await prisma.certifiedStudent.upsert({
      where: {
        tutorId_studentId: {
          tutorId: request.tutorId,
          studentId: request.studentId,
        },
      },
      create: {
        tutorId: request.tutorId,
        studentId: request.studentId,
      },
      update: {},
    });

    revalidatePath("/dashboard/tutoring");
    revalidatePath(`/tutoring/${request.tutorId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to mark tutoring as success:", error);
    return { success: false, error: "Failed to mark tutoring as success" };
  }
}

export async function isCertifiedClient(tutorId: string, studentId: string) {
  try {
    const certified = await prisma.certifiedStudent.findUnique({
      where: {
        tutorId_studentId: {
          tutorId,
          studentId,
        },
      },
    });
    return !!certified;
  } catch {
    return false;
  }
}
