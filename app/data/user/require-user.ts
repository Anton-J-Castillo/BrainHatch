import "server-only";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const requireUser = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("requireUser: Error getting session ->", err);
    throw new Error(
      `CRITICAL_SESSION_ERROR: ${err?.message || "Unknown error"} - ${
        err?.stack || ""
      }`
    );
  }

  if (!session) {
    return redirect("/login");
  }

  return session.user;
};
