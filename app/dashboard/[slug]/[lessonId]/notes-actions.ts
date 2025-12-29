"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { ApiResponse } from "@/lib/types";

export async function toggleBookmark(lessonId: string): Promise<ApiResponse> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { status: "error", message: "Unauthorized" };
  }

  try {
    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_lessonId: {
          userId: session.user.id,
          lessonId,
        },
      },
    });

    if (existingBookmark) {
      await prisma.bookmark.delete({
        where: {
          id: existingBookmark.id,
        },
      });
      revalidatePath("/dashboard", "layout");
      return { status: "success", message: "Bookmark removed" };
    } else {
      await prisma.bookmark.create({
        data: {
          userId: session.user.id,
          lessonId,
        },
      });
      revalidatePath("/dashboard", "layout");
      return { status: "success", message: "Bookmark added" };
    }
  } catch (error) {
    console.error("Toggle bookmark error:", error);
    return { status: "error", message: "Failed to toggle bookmark" };
  }
}

export async function saveNote(
  lessonId: string,
  content: string,
  timestamp?: number
): Promise<ApiResponse> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { status: "error", message: "Unauthorized" };
  }

  try {
    await prisma.note.create({
      data: {
        userId: session.user.id,
        lessonId,
        content,
        timestamp: timestamp ? Math.floor(timestamp) : undefined,
      },
    });

    revalidatePath("/dashboard", "layout");
    return { status: "success", message: "Note saved" };
  } catch (error) {
    console.error("Save note error:", error);
    return { status: "error", message: "Failed to save note" };
  }
}

export async function deleteNote(noteId: string): Promise<ApiResponse> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { status: "error", message: "Unauthorized" };
  }

  try {
    const note = await prisma.note.findUnique({
      where: { id: noteId },
    });

    if (!note || note.userId !== session.user.id) {
      return { status: "error", message: "Note not found or unauthorized" };
    }

    await prisma.note.delete({
      where: { id: noteId },
    });

    revalidatePath("/dashboard", "layout");
    return { status: "success", message: "Note deleted" };
  } catch (error) {
    console.error("Delete note error:", error);
    return { status: "error", message: "Failed to delete note" };
  }
}
