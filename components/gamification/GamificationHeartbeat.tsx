"use client";

import { useEffect } from "react";
import { heartbeat } from "@/app/actions/gamification";

export function GamificationHeartbeat() {
  useEffect(() => {
    // Run heartbeat immediately on load
    heartbeat();

    // Then run every 60 seconds
    const interval = setInterval(() => {
      // Only run if the page is visible to avoid double counting or unnecessary calls
      if (document.visibilityState === "visible") {
        heartbeat();
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return null; // This component doesn't render anything
}
