export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import {
  notificationEmitter,
  NOTIFICATION_EVENT,
  GLOBAL_NOTIFICATION_EVENT,
  type NotificationEvent,
} from "@/lib/events";

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const userId = session.user.id;

  const stream = new ReadableStream({
    start(controller) {
      const onNotification = (data: NotificationEvent) => {
        console.log(
          "[SSE] Received event for",
          data.userId,
          "Current user:",
          userId
        );
        // Only send if it matches the current user
        if (data.userId === userId) {
          console.log("[SSE] Pushing to client", userId);
          const chunk = `data: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(new TextEncoder().encode(chunk));
        }
      };

      const onGlobalNotification = (data: NotificationEvent) => {
        console.log("[SSE] Pushing broadcast to client", userId);
        const chunk = `data: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(new TextEncoder().encode(chunk));
      };

      console.log("[SSE] Client connected:", userId);
      notificationEmitter.on(NOTIFICATION_EVENT, onNotification);
      notificationEmitter.on(GLOBAL_NOTIFICATION_EVENT, onGlobalNotification);

      // Keep connection alive with a heartbeat every 30 seconds
      const heartbeat = setInterval(() => {
        controller.enqueue(new TextEncoder().encode(": heartbeat\n\n"));
      }, 30000);

      req.signal.addEventListener("abort", () => {
        notificationEmitter.off(NOTIFICATION_EVENT, onNotification);
        notificationEmitter.off(
          GLOBAL_NOTIFICATION_EVENT,
          onGlobalNotification
        );
        clearInterval(heartbeat);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
