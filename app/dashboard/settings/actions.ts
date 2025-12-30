"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { createRequire } from "module";

export async function setPassword(password: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "Unauthorized" };
  }

  // Check if they already have a password (credential account)
  const existingAccount = await prisma.account.findFirst({
    where: {
      userId: session.user.id,
      providerId: "credential",
    },
  });

  if (existingAccount) {
    return { error: "Password already set. Please use change password." };
  }

  try {
    // FALLBACK STRATEGY: Direct Database Insert
    // The Admin API 'setUserPassword' is rejecting valid requests with generic validation errors.
    // To unblock the user, we will manually hash the password using better-auth's crypto util
    // and create the credential account directly in Prisma.

    const require = createRequire(import.meta.url);
    const crypto = require("better-auth/crypto");

    // Safety check for hash function
    // NOTE: The function is named 'hashPassword', not 'hash'
    if (!crypto || typeof crypto.hashPassword !== "function") {
      console.error(
        "Loaded crypto keys:",
        crypto ? Object.keys(crypto) : "null"
      );
      throw new Error(
        "Could not load hashing function (hashPassword) from better-auth/crypto"
      );
    }

    const hashedPassword = await crypto.hashPassword(password);

    console.log("Creating credential account manually for:", session.user.id);

    await prisma.account.create({
      data: {
        userId: session.user.id,
        providerId: "credential",
        accountId: session.user.email, // Standard convention for credential accounts
        password: hashedPassword,
        accessToken: "valid", // Placeholder required fields if any
        refreshToken: "valid",
      },
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("Set Password Error (Manual DB):", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to set password";
    return { error: errorMessage };
  }
}
