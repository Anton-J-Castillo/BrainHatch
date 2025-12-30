import { EventEmitter } from "events";

export interface NotificationEvent {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link?: string | null;
  createdAt: Date | string;
}

const globalForEvents = global as unknown as {
  notificationEmitter: EventEmitter;
};

// Use the existing global emitter or create a new one
const notificationEmitter =
  globalForEvents.notificationEmitter || new EventEmitter();

// In development, store the emitter globally to survive HMR
if (process.env.NODE_ENV !== "production") {
  if (!globalForEvents.notificationEmitter) {
    globalForEvents.notificationEmitter = notificationEmitter;
    console.log("[Events] Created new global notificationEmitter");
  } else {
    console.log("[Events] Reusing existing global notificationEmitter");
  }
}

export { notificationEmitter };

// Event name constants
export const NOTIFICATION_EVENT = "new-notification";
export const GLOBAL_NOTIFICATION_EVENT = "global-notification";
