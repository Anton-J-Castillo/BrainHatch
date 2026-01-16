import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { env } from "@/lib/env";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function constructS3Url(key: string | null | undefined): string {
  if (!key) return "";
  const bucketName = env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES;
  return `https://${bucketName}.fly.storage.tigris.dev/${key}`;
}

export function sortLessonsByNumber(
  lessons: Array<{
    position: number;
    lessonNumber: string | null;
  }>
) {
  return lessons.sort((a, b) => {
    // If both have lessonNumber, sort by that
    if (a.lessonNumber && b.lessonNumber) {
      const [aMajor, aMinor] = a.lessonNumber.split(".").map(Number);
      const [bMajor, bMinor] = b.lessonNumber.split(".").map(Number);

      if (aMajor !== bMajor) {
        return aMajor - bMajor;
      }
      return aMinor - bMinor;
    }

    // If only one has lessonNumber, prioritize it
    if (a.lessonNumber) return -1;
    if (b.lessonNumber) return 1;

    // Otherwise, sort by position
    return a.position - b.position;
  });
}
export function formatTimeTo12h(time: string): string {
  if (!time) return "";
  const [hours, minutes] = time.split(":").map(Number);
  const ampm = hours >= 12 ? "PM" : "AM";
  const hours12 = hours % 12 || 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${ampm}`;
}
