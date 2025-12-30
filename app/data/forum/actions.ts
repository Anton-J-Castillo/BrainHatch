"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { emitNotification } from "@/app/actions/notifications";

// Helper to generate slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

// Get all categories
export async function getForumCategories() {
  const categories = await prisma.forumCategory.findMany({
    orderBy: { order: "asc" },
    include: {
      threads: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: {
          author: true,
          _count: {
            select: { posts: true },
          },
        },
      },
      _count: {
        select: { threads: true },
      },
    },
  });

  return categories;
}

// Get threads in a category
export async function getCategoryThreads(categorySlug: string) {
  const category = await prisma.forumCategory.findUnique({
    where: { slug: categorySlug },
    include: {
      threads: {
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
        include: {
          author: true,
          _count: {
            select: { posts: true },
          },
          posts: {
            orderBy: { createdAt: "desc" },
            take: 1,
            include: {
              author: true,
            },
          },
        },
      },
    },
  });

  return category;
}

// Get single thread with posts
export async function getThread(threadSlug: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;

  // Increment view count
  await prisma.forumThread.update({
    where: { slug: threadSlug },
    data: { views: { increment: 1 } },
  });

  const thread = await prisma.forumThread.findUnique({
    where: { slug: threadSlug },
    include: {
      category: true,
      author: true,
      posts: {
        where: { parentId: null }, // Only top-level posts
        orderBy: { createdAt: "asc" },
        include: {
          author: true,
          replies: {
            orderBy: { createdAt: "asc" },
            include: {
              author: true,
              _count: {
                select: { likes: true },
              },
              likes: userId
                ? {
                    where: { userId },
                  }
                : false,
            },
          },
          _count: {
            select: { likes: true },
          },
          likes: userId
            ? {
                where: { userId },
              }
            : false,
        },
      },
    },
  });

  return thread;
}

// Create new thread
export async function createThread(
  categoryId: string,
  title: string,
  content: string
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;

  if (!userId) {
    throw new Error("You must be logged in to create a thread");
  }

  const slug = generateSlug(title);

  // Check if slug exists and make unique
  const existingThread = await prisma.forumThread.findUnique({
    where: { slug },
  });

  const finalSlug = existingThread ? `${slug}-${Date.now()}` : slug;

  const thread = await prisma.forumThread.create({
    data: {
      title,
      slug: finalSlug,
      categoryId,
      authorId: userId,
      posts: {
        create: {
          content,
          authorId: userId,
        },
      },
    },
  });

  const category = await prisma.forumCategory.findUnique({
    where: { id: categoryId },
    select: { slug: true },
  });

  revalidatePath(`/forums/${category?.slug}`);
  redirect(`/forums/${category?.slug}/${thread.slug}`);
}

// Create post reply
export async function createPost(
  threadId: string,
  content: string,
  parentId?: string
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;

  if (!userId) {
    throw new Error("You must be logged in to post");
  }

  await prisma.forumPost.create({
    data: {
      content,
      threadId,
      authorId: userId,
      parentId,
    },
  });

  const thread = await prisma.forumThread.findUnique({
    where: { id: threadId },
    include: {
      category: true,
    },
  });

  if (parentId) {
    const parentPost = await prisma.forumPost.findUnique({
      where: { id: parentId },
      select: { authorId: true },
    });

    if (parentPost && parentPost.authorId !== userId) {
      const threadForNotif = await prisma.forumThread.findUnique({
        where: { id: threadId },
        include: { category: true },
      });

      if (threadForNotif) {
        const notificationData = {
          userId: parentPost.authorId,
          type: "FORUM_REPLY" as const,
          title: "New Forum Reply",
          message: `${session.user.name || "Someone"} replied to your post`,
          link: `/forums/${threadForNotif.category.slug}/${threadForNotif.slug}`,
          read: false,
          id: `temp-${Date.now()}-${parentPost.authorId}`,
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
    }
  }

  revalidatePath(`/forums/${thread?.category.slug}/${thread?.slug}`);
}

// Toggle post like
export async function togglePostLike(postId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;

  if (!userId) {
    throw new Error("You must be logged in to like posts");
  }

  const existingLike = await prisma.forumPostLike.findUnique({
    where: {
      postId_userId: {
        postId,
        userId,
      },
    },
  });

  if (existingLike) {
    await prisma.forumPostLike.delete({
      where: { id: existingLike.id },
    });
  } else {
    await prisma.forumPostLike.create({
      data: {
        postId,
        userId,
      },
    });
  }

  const post = await prisma.forumPost.findUnique({
    where: { id: postId },
    include: {
      thread: {
        include: {
          category: true,
        },
      },
    },
  });

  revalidatePath(`/forums/${post?.thread.category.slug}/${post?.thread.slug}`);
}

export async function deleteThread(threadId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;
  const userRole = session?.user?.role; // or session?.user?.isAdmin

  if (!userId) {
    throw new Error("You must be logged in");
  }

  const thread = await prisma.forumThread.findUnique({
    where: { id: threadId },
    include: { category: true },
  });

  if (!thread) {
    throw new Error("Thread not found");
  }

  // Only allow thread deletion if user is author OR admin
  if (thread.authorId !== userId && userRole !== "admin") {
    throw new Error(
      "You can only delete your own thread unless you're an admin"
    );
  }

  // Delete all posts in the thread first (optional if you have cascade in DB)
  await prisma.forumPost.deleteMany({
    where: { threadId },
  });

  // Delete the thread
  await prisma.forumThread.delete({
    where: { id: threadId },
  });

  // Revalidate forum category page
  revalidatePath(`/forums/${thread.category.slug}`);
  revalidatePath("/forums");

  redirect(`/forums/${thread.category.slug}`);
}

// Delete post (only author can delete)
export async function deletePost(postId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;
  const userRole = session?.user?.role;

  if (!userId) {
    throw new Error("You must be logged in");
  }

  const post = await prisma.forumPost.findUnique({
    where: { id: postId },
    include: {
      thread: {
        include: {
          category: true,
        },
      },
    },
  });

  if (!post) {
    throw new Error("Post not found");
  }

  if (post.authorId !== userId && userRole !== "admin") {
    throw new Error("You can only delete your own posts");
  }

  await prisma.forumPost.delete({
    where: { id: postId },
  });

  revalidatePath(`/forums/${post.thread.category.slug}/${post.thread.slug}`);
}

// Edit post (only author can edit)
export async function editPost(postId: string, content: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;

  if (!userId) {
    throw new Error("You must be logged in");
  }

  const post = await prisma.forumPost.findUnique({
    where: { id: postId },
    include: {
      thread: {
        include: {
          category: true,
        },
      },
    },
  });

  if (!post) {
    throw new Error("Post not found");
  }

  if (post.authorId !== userId) {
    throw new Error("You can only edit your own posts");
  }

  await prisma.forumPost.update({
    where: { id: postId },
    data: {
      content,
      isEdited: true,
    },
  });

  revalidatePath(`/forums/${post.thread.category.slug}/${post.thread.slug}`);
}
