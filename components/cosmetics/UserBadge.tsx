import Image from "next/image";
import { cn } from "@/lib/utils";
import { getBadgeIcon } from "@/lib/badge-icons";

interface UserBadgeProps {
  badgeUrl?: string | null;
  badgeText?: string;
  badgeIcon?: string | null;
  className?: string;
}

export function UserBadge({
  badgeUrl,
  badgeText,
  badgeIcon,
  className,
}: UserBadgeProps) {
  if (!badgeUrl) return null;

  // Check if it's a hex color (starts with #)
  const isColor = badgeUrl.startsWith("#");

  if (isColor) {
    // Only show text badge if badgeText is provided and not empty
    if (!badgeText || badgeText.trim() === "") return null;
    
    const IconComponent = badgeIcon ? getBadgeIcon(badgeIcon) : null;
    
    return (
      <div
        className={cn(
          "px-2 py-0.5 rounded-full text-xs font-bold text-white inline-flex items-center gap-1",
          className
        )}
        style={{
          backgroundColor: badgeUrl,
          textShadow: "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
        }}
      >
        {IconComponent && <IconComponent className="size-3" />}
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
