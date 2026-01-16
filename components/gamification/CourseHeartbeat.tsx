"use client";

import { useEffect } from "react";
import { heartbeat } from "@/app/actions/gamification";

export function CourseHeartbeat({ courseId }: { courseId: string }) {
  useEffect(() => {
    // Run an initial heartbeat for the course
    heartbeat(courseId);

    // Then run every 60 seconds
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        heartbeat(courseId);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [courseId]);

  return null;
}
