"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  readCommunityEvents,
  writeCommunityEvents,
  readCommunityResources,
  writeCommunityResources,
  readCommunityNewsletter,
  writeCommunityNewsletter,
  CommunityEvent,
  CommunityResource,
  CommunityNewsletter,
} from "@/lib/community-store";

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

// -------------------------------------------------------------
// COMMUNITY FORUM & ACCOMPLISHMENTS FEED
// -------------------------------------------------------------

export async function getCommunityFeedPosts({
  categorySlug,
  limit = 25,
}: {
  categorySlug?: string;
  limit?: number;
} = {}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currentUserId = session?.user?.id;

    const where: Record<string, unknown> = {};
    if (categorySlug && categorySlug !== "all") {
      where.category = { slug: categorySlug };
    }

    const threads = await prisma.forumThread.findMany({
      where,
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      take: limit,
      include: {
        category: true,
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            role: true,
            level: true,
            usernameEffect: true,
            equippedBorderId: true,
            equippedBannerId: true,
            inventory: {
              select: {
                item: {
                  select: {
                    id: true,
                    imageUrl: true,
                    type: true,
                  },
                },
              },
            },
          },
        },
        posts: {
          orderBy: { createdAt: "asc" },
          take: 1, // original post
          include: {
            _count: {
              select: { likes: true },
            },
            likes: currentUserId
              ? {
                  where: { userId: currentUserId },
                  select: { id: true },
                }
              : false,
          },
        },
        _count: {
          select: { posts: true },
        },
      },
    });

    return threads.map((t) => {
      const originalPost = t.posts[0];
      const hasLiked =
        Array.isArray(originalPost?.likes) && originalPost.likes.length > 0;
      return {
        id: t.id,
        title: t.title,
        slug: t.slug,
        isPinned: t.isPinned,
        isLocked: t.isLocked,
        views: t.views,
        createdAt: t.createdAt,
        category: t.category,
        author: t.author,
        replyCount: Math.max((t._count?.posts || 0) - 1, 0),
        firstPost: originalPost
          ? {
              id: originalPost.id,
              content: originalPost.content,
              likeCount: originalPost._count?.likes || 0,
              hasLiked,
            }
          : null,
      };
    });
  } catch (error) {
    console.error("[getCommunityFeedPosts] Error:", error);
    return [];
  }
}

export async function createCommunityPost({
  title,
  content,
  categorySlug = "success-stories",
}: {
  title: string;
  content: string;
  categorySlug?: string;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return { success: false, error: "You must be signed in to post." };
  }

  if (!title.trim() || !content.trim()) {
    return { success: false, error: "Title and content are required." };
  }

  try {
    // Find or create the category if missing
    let category = await prisma.forumCategory.findUnique({
      where: { slug: categorySlug },
    });

    if (!category) {
      // Auto-create category with a sensible name
      const categoryNames: Record<string, string> = {
        "success-stories": "Accomplishments & Wins",
        "general-discussion": "General Discussion",
        "course-questions": "Study Questions",
        announcements: "Announcements & Updates",
      };
      const name = categoryNames[categorySlug] || "General Discussion";
      category = await prisma.forumCategory.create({
        data: {
          name,
          slug: categorySlug,
          description: `Community posts for ${name}`,
        },
      });
    }

    const baseSlug = generateSlug(title) || "post";
    const existing = await prisma.forumThread.findUnique({
      where: { slug: baseSlug },
    });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-6)}` : baseSlug;

    const thread = await prisma.forumThread.create({
      data: {
        title: title.trim(),
        slug: finalSlug,
        categoryId: category.id,
        authorId: session.user.id,
        posts: {
          create: {
            content: content.trim(),
            authorId: session.user.id,
          },
        },
      },
    });

    revalidatePath("/");
    revalidatePath(`/forums/${category.slug}`);
    return {
      success: true,
      threadSlug: thread.slug,
      categorySlug: category.slug,
    };
  } catch (error) {
    console.error("[createCommunityPost] Error:", error);
    return { success: false, error: "Failed to create post. Please try again." };
  }
}

export async function togglePostLike(postId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return { success: false, error: "Please sign in to like posts." };
  }

  try {
    const existingLike = await prisma.forumPostLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: session.user.id,
        },
      },
    });

    if (existingLike) {
      await prisma.forumPostLike.delete({
        where: { id: existingLike.id },
      });
      revalidatePath("/");
      return { success: true, liked: false };
    } else {
      await prisma.forumPostLike.create({
        data: {
          postId,
          userId: session.user.id,
        },
      });
      revalidatePath("/");
      return { success: true, liked: true };
    }
  } catch (error) {
    console.error("[togglePostLike] Error:", error);
    return { success: false, error: "Failed to like post." };
  }
}

// -------------------------------------------------------------
// COMMUNITY EVENTS & WORKSHOPS
// -------------------------------------------------------------

export async function getCommunityEvents(): Promise<CommunityEvent[]> {
  return readCommunityEvents();
}

export async function createCommunityEvent(data: {
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  link?: string;
  category: "Study Jam" | "Exam Review" | "Workshop" | "Q&A" | "Social";
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { success: false, error: "You must be signed in." };
  }

  // Allow admin or creators to post events
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, canCreateCourses: true },
  });

  const isAuthorized = user?.role === "admin" || user?.canCreateCourses;
  if (!isAuthorized) {
    return { success: false, error: "Only admins and tutors can post events." };
  }

  const events = readCommunityEvents();
  const newEvent: CommunityEvent = {
    id: `evt-${Date.now()}`,
    title: data.title.trim(),
    description: data.description.trim(),
    date: data.date.trim(),
    time: data.time.trim(),
    location: data.location.trim(),
    link: data.link?.trim() || undefined,
    category: data.category,
    createdAt: new Date().toISOString(),
  };

  events.unshift(newEvent);
  writeCommunityEvents(events);
  revalidatePath("/");
  return { success: true, event: newEvent };
}

export async function deleteCommunityEvent(id: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { success: false, error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (user?.role !== "admin") {
    return { success: false, error: "Admin access required" };
  }

  const events = readCommunityEvents().filter((e) => e.id !== id);
  writeCommunityEvents(events);
  revalidatePath("/");
  return { success: true };
}

// -------------------------------------------------------------
// COMMUNITY RESOURCES & CHEATSHEETS
// -------------------------------------------------------------

export async function getCommunityResources(): Promise<CommunityResource[]> {
  return readCommunityResources();
}

export async function createCommunityResource(data: {
  title: string;
  description: string;
  url: string;
  category: "Cheat Sheet" | "Study Guide" | "Practice Test" | "Notes" | "Tool";
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { success: false, error: "You must be signed in." };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, canCreateCourses: true, name: true },
  });

  const isAuthorized = user?.role === "admin" || user?.canCreateCourses;
  if (!isAuthorized) {
    return { success: false, error: "Only admins and creators can upload resources." };
  }

  const resources = readCommunityResources();
  const newResource: CommunityResource = {
    id: `res-${Date.now()}`,
    title: data.title.trim(),
    description: data.description.trim(),
    url: data.url.trim(),
    category: data.category,
    authorName: user?.name || "BrainHatch Educator",
    createdAt: new Date().toISOString(),
  };

  resources.unshift(newResource);
  writeCommunityResources(resources);
  revalidatePath("/");
  return { success: true, resource: newResource };
}

export async function deleteCommunityResource(id: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { success: false, error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (user?.role !== "admin") {
    return { success: false, error: "Admin access required" };
  }

  const resources = readCommunityResources().filter((r) => r.id !== id);
  writeCommunityResources(resources);
  revalidatePath("/");
  return { success: true };
}

// -------------------------------------------------------------
// COMMUNITY NEWSLETTER
// -------------------------------------------------------------

export async function getCommunityNewsletter(): Promise<CommunityNewsletter> {
  return readCommunityNewsletter();
}

export async function updateCommunityNewsletter(data: {
  title: string;
  issue: string;
  content: string;
  highlights: string[];
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { success: false, error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, name: true },
  });

  if (user?.role !== "admin") {
    return { success: false, error: "Admin access required" };
  }

  const updated: CommunityNewsletter = {
    title: data.title.trim(),
    issue: data.issue.trim(),
    date: "Just Now",
    content: data.content.trim(),
    highlights: data.highlights.filter((h) => h.trim().length > 0),
    authorName: user?.name || "BrainHatch Team",
    updatedAt: new Date().toISOString(),
  };

  writeCommunityNewsletter(updated);
  revalidatePath("/");
  return { success: true, newsletter: updated };
}

// -------------------------------------------------------------
// POPULAR STUDY GROUPS
// -------------------------------------------------------------

export async function getPopularStudyGroups(limit = 4) {
  try {
    const groups = await prisma.studyGroup.findMany({
      where: { isPublic: true },
      take: limit,
      orderBy: {
        members: {
          _count: "desc",
        },
      },
      include: {
        creator: {
          select: { id: true, name: true, image: true },
        },
        _count: {
          select: { members: true },
        },
      },
    });

    return groups;
  } catch (error) {
    console.error("[getPopularStudyGroups] Error:", error);
    return [];
  }
}
