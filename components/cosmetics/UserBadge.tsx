import Image from "next/image";
import { cn } from "@/lib/utils";

interface UserBadgeProps {
  badgeUrl?: string | null;
  badgeText?: string;
  className?: string;
}

export function UserBadge({
  badgeUrl,
  badgeText = "Badge",
  className,
}: UserBadgeProps) {
  if (!badgeUrl) return null;

  // Check if it's a hex color (starts with #)
  const isColor = badgeUrl.startsWith("#");

  if (isColor) {
    return (
      <div
        className={cn(
          "px-2 py-0.5 rounded-full text-xs font-bold text-white inline-flex items-center",
          className
        )}
        style={{
          backgroundColor: badgeUrl,
          textShadow: "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
        }}
      >
        {badgeText}
      </div>
    );
  }

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <Image
        src={badgeUrl}
        alt="Badge"
        width={20}
        height={20}
        className="object-contain"
      />
    </div>
  );
}
